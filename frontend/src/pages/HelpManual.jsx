import React, { useState } from "react";

const PUBLIC_STEPS = [
  { title: "1. Report an issue", text: "Go to 'Report Issue'. Give it a short title (e.g. 'Pothole near bus stop') — our AI will suggest a category as you type. Add a photo and pin the exact spot on the map. Submit." },
  { title: "2. Check for duplicates", text: "Before submitting, we automatically check if someone nearby already reported the same problem. If so, you can upvote their report instead — this helps authorities see what matters most." },
  { title: "3. Browse & upvote", text: "On the 'Feed' page, browse issues near you. Upvote (▲) anything affecting you too — more upvotes means higher priority for authorities." },
  { title: "4. Track progress", text: "Open any issue to see its status: Reported → Acknowledged → In Progress → Resolved. Comment to add updates or ask questions." },
  { title: "5. Earn civic points", text: "You earn points for reporting (+5), commenting (+1), and having your issue resolved (+10 bonus). Check the Leaderboard to see top contributors." },
];

const AUTHORITY_STEPS = [
  { title: "1. Register as Authority", text: "During sign-up, choose 'Authority / Moderator' and enter your invite code (given by your administrator) plus your department/ward name." },
  { title: "2. Open the Admin Dashboard", text: "See total/open/resolved issue counts, breakdowns by category and status, and average resolution time." },
  { title: "3. Use the Priority Queue", text: "Issues are automatically ranked using an AI priority score combining severity (e.g. water leakage > faded paint), community upvotes, and how long the issue has been open." },
  { title: "4. Update status", text: "Open any issue and move it through Reported → Acknowledged → In Progress → Resolved. Marking 'Resolved' requires uploading a proof-of-fix photo, which is shown publicly to build trust." },
  { title: "5. Reward reporters", text: "When you resolve an issue, the original reporter automatically gets bonus civic points — no extra action needed from you." },
];

export default function HelpManual() {
  const [tab, setTab] = useState("public");

  return (
    <div className="page-shell narrow">
      <h1 className="page-title">Help & User Manual</h1>
      <p className="page-sub">CivicFix connects residents with local authorities to report, track, and resolve neighborhood issues.</p>

      <div className="role-toggle" style={{ marginBottom: "24px" }}>
        <button className={tab === "public" ? "role-btn active" : "role-btn"} onClick={() => setTab("public")}>For Residents (Public)</button>
        <button className={tab === "authority" ? "role-btn active" : "role-btn"} onClick={() => setTab("authority")}>For Authorities</button>
      </div>

      <div className="help-steps">
        {(tab === "public" ? PUBLIC_STEPS : AUTHORITY_STEPS).map((s) => (
          <div key={s.title} className="help-step panel">
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>

      <div className="panel" style={{ marginTop: "24px" }}>
        <h3>What the "AI" features actually do</h3>
        <ul>
          <li><strong>Category suggestion:</strong> analyzes your issue title/description text for keywords (e.g. "pothole", "streetlight") and suggests the right category instantly.</li>
          <li><strong>Duplicate detection:</strong> checks new reports against nearby open issues (same category, within ~150m, reported recently) so effort isn't wasted on repeat tickets.</li>
          <li><strong>Priority scoring:</strong> combines issue severity, upvote count, and days open into a single score so authorities always see what matters most first.</li>
        </ul>
      </div>
    </div>
  );
}
