/**
 * priorityScorer.js
 * Scores every open issue so the authority dashboard can triage what to fix
 * first, instead of a plain "oldest first" or "most upvoted" list — combines
 * severity, community demand (upvotes), and how long it's been neglected.
 */

const SEVERITY_WEIGHTS = {
  "Water Leakage": 10,
  "Sewage": 10,
  "Pothole": 8,
  "Road Damage": 8,
  "Streetlight": 5,
  "Public Property Damage": 4,
  "Garbage": 5,
  "Other": 3,
};

function scoreIssue(issue) {
  const severity = SEVERITY_WEIGHTS[issue.category] ?? 3;
  const upvotes = (issue.upvotes || []).length;
  const daysOpen = Math.floor((Date.now() - new Date(issue.createdAt)) / (1000 * 60 * 60 * 24));

  // severity dominates, upvotes show community demand, age prevents neglect
  // (capped so a very old low-severity issue doesn't outrank an urgent new one)
  const score = severity * 4 + upvotes * 3 + Math.min(daysOpen, 20) * 1;

  let tier = "Low";
  if (score >= 55) tier = "Critical";
  else if (score >= 38) tier = "High";
  else if (score >= 22) tier = "Medium";

  return { score, tier, daysOpen };
}

module.exports = { scoreIssue, SEVERITY_WEIGHTS };
