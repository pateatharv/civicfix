const express = require("express");
const Issue = require("../models/Issue");
const User = require("../models/User");
const { protect, authorityOnly } = require("../middleware/authMiddleware");
const { classifyCategory } = require("../utils/categoryClassifier");
const { findPossibleDuplicates } = require("../utils/duplicateDetector");
const { scoreIssue } = require("../utils/priorityScorer");

const router = express.Router();

// Attach priority score/tier to a plain issue object for API responses
function withPriority(issueDoc) {
  const issue = issueDoc.toObject ? issueDoc.toObject() : issueDoc;
  const { score, tier, daysOpen, slaDays, isOverdue, daysRemaining } = scoreIssue(issue);
  return { ...issue, priorityScore: score, priorityTier: tier, daysOpen, slaDays, isOverdue, daysRemaining };
}

// ---------- Public (auth required, any role) ----------
router.use(protect);

// GET /api/issues — feed of all issues (filter by status/category via query params)
router.get("/", async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;

  const issues = await Issue.find(filter).populate("reporter", "name").sort({ createdAt: -1 });
  res.json(issues.map(withPriority));
});

// GET /api/issues/:id
router.get("/:id", async (req, res) => {
  const issue = await Issue.findById(req.params.id)
    .populate("reporter", "name")
    .populate("comments.user", "name");
  if (!issue) return res.status(404).json({ message: "Issue not found" });
  res.json(withPriority(issue));
});

// POST /api/issues/classify-category — AI category suggestion, live preview
router.post("/classify-category", (req, res) => {
  const { title, description } = req.body;
  const result = classifyCategory(`${title} ${description}`);
  res.json(result);
});

// POST /api/issues/check-duplicates — AI duplicate detection before submitting
router.post("/check-duplicates", async (req, res) => {
  const { category, location } = req.body;
  if (!category || !location) return res.json({ duplicates: [] });

  const candidates = await Issue.find({ category, status: { $ne: "Resolved" } });
  const duplicates = findPossibleDuplicates({ category, location }, candidates);
  res.json({ duplicates });
});

// POST /api/issues — report a new issue
router.post("/", async (req, res) => {
  try {
    const { title, description, category, photo, location } = req.body;
    if (!title || !category || !location?.lat || !location?.lng) {
      return res.status(400).json({ message: "Title, category, and location are required" });
    }

    const issue = await Issue.create({
      reporter: req.user._id,
      title, description, category, photo, location,
    });

    req.user.points += 5; // civic points for reporting
    await req.user.save();

    const populated = await issue.populate("reporter", "name");
    res.status(201).json(withPriority(populated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/issues/:id/upvote — toggle upvote
router.post("/:id/upvote", async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ message: "Issue not found" });

  const userId = req.user._id.toString();
  const alreadyUpvoted = issue.upvotes.some((id) => id.toString() === userId);

  if (alreadyUpvoted) {
    issue.upvotes = issue.upvotes.filter((id) => id.toString() !== userId);
  } else {
    issue.upvotes.push(req.user._id);
  }
  await issue.save();
  res.json(withPriority(issue));
});

// POST /api/issues/:id/comments — add a comment
router.post("/:id/comments", async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ message: "Comment text required" });

  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ message: "Issue not found" });

  issue.comments.push({ user: req.user._id, userName: req.user.name, text });
  await issue.save();

  req.user.points += 1; // small points for civic engagement via comments
  await req.user.save();

  res.status(201).json(withPriority(issue));
});

// GET /api/issues/meta/leaderboard — top civic reporters
router.get("/meta/leaderboard", async (req, res) => {
  const top = await User.find({ role: "public" })
    .sort({ points: -1 })
    .limit(10)
    .select("name points");
  res.json(top);
});

// ---------- Authority-only ----------

// GET /api/issues/meta/priority-queue — all open issues sorted by AI priority score
router.get("/meta/priority-queue", authorityOnly, async (req, res) => {
  const issues = await Issue.find({ status: { $ne: "Resolved" } })
    .populate("reporter", "name");
  const scored = issues.map(withPriority).sort((a, b) => b.priorityScore - a.priorityScore);
  res.json(scored);
});

// GET /api/issues/meta/stats — admin dashboard summary stats
router.get("/meta/stats", authorityOnly, async (req, res) => {
  const all = await Issue.find();
  const byStatus = {};
  const byCategory = {};
  let totalResolutionDays = 0;
  let resolvedCount = 0;

  all.forEach((i) => {
    byStatus[i.status] = (byStatus[i.status] || 0) + 1;
    byCategory[i.category] = (byCategory[i.category] || 0) + 1;
    if (i.status === "Resolved") {
      resolvedCount += 1;
      totalResolutionDays += (new Date(i.updatedAt) - new Date(i.createdAt)) / (1000 * 60 * 60 * 24);
    }
  });

  res.json({
    total: all.length,
    byStatus,
    byCategory,
    avgResolutionDays: resolvedCount ? Math.round((totalResolutionDays / resolvedCount) * 10) / 10 : 0,
  });
});

// PUT /api/issues/:id/status — authority updates status (optionally with resolution photo)
router.put("/:id/status", authorityOnly, async (req, res) => {
  const { status, resolutionPhoto } = req.body;
  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ message: "Issue not found" });

  issue.status = status;
  if (status === "Resolved" && resolutionPhoto) {
    issue.resolutionPhoto = resolutionPhoto;
    issue.resolvedAt = new Date();
    const reporter = await User.findById(issue.reporter);
    if (reporter) {
      reporter.points += 10; // bonus points to the original reporter when resolved
      await reporter.save();
    }
  }
  await issue.save();
  res.json(withPriority(issue));
});

// POST /api/issues/:id/reopen — reporter (or an upvoter) can reopen a Resolved
// issue within 3 days if the fix wasn't real. Accountability check on the
// authority's "Resolved" claim, instead of just trusting the status change.
const REOPEN_WINDOW_DAYS = 3;

router.post("/:id/reopen", async (req, res) => {
  const { reason } = req.body;
  if (!reason?.trim()) return res.status(400).json({ message: "Please explain why this isn't actually fixed." });

  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ message: "Issue not found" });
  if (issue.status !== "Resolved") return res.status(400).json({ message: "Only Resolved issues can be reopened." });

  const userId = req.user._id.toString();
  const isReporter = issue.reporter.toString() === userId;
  const isUpvoter = issue.upvotes.some((id) => id.toString() === userId);
  if (!isReporter && !isUpvoter) {
    return res.status(403).json({ message: "Only the original reporter or someone who upvoted this can reopen it." });
  }

  const daysSinceResolved = issue.resolvedAt
    ? (Date.now() - new Date(issue.resolvedAt)) / (1000 * 60 * 60 * 24)
    : Infinity;
  if (daysSinceResolved > REOPEN_WINDOW_DAYS) {
    return res.status(400).json({ message: `Reopen window has passed (issues can only be reopened within ${REOPEN_WINDOW_DAYS} days of being marked Resolved).` });
  }

  issue.status = "In Progress";
  issue.resolvedAt = null;
  issue.resolutionPhoto = "";
  issue.reopenHistory.push({ reopenedBy: req.user._id, reopenedByName: req.user.name, reason });
  await issue.save();

  const populated = await issue.populate("reporter", "name");
  res.json(withPriority(populated));
});

module.exports = router;
