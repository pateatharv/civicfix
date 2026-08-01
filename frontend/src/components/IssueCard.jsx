import React from "react";
import { Link } from "react-router-dom";
import { StatusBadge, PriorityBadge, CategoryBadge } from "./Badges.jsx";

export default function IssueCard({ issue, onUpvote, currentUserId }) {
  const upvoted = issue.upvotes?.some((u) => (u._id || u) === currentUserId);

  return (
    <div className="issue-card">
      {issue.photo && <img src={issue.photo} alt={issue.title} className="issue-photo" />}
      <div className="issue-card-body">
        <div className="issue-card-top">
          <CategoryBadge category={issue.category} />
          <StatusBadge status={issue.status} />
        </div>
        <Link to={`/issues/${issue._id}`} className="issue-title-link">
          <h3>{issue.title}</h3>
        </Link>
        {issue.description && <p className="issue-desc">{issue.description}</p>}
        <p className="issue-meta">
          Reported by {issue.reporter?.name || "someone"} · {new Date(issue.createdAt).toLocaleDateString()}
        </p>
        <div className="issue-card-bottom">
          <PriorityBadge tier={issue.priorityTier} />
          <button
            className={`upvote-btn ${upvoted ? "upvoted" : ""}`}
            onClick={() => onUpvote(issue._id)}
          >
            ▲ {issue.upvotes?.length || 0}
          </button>
        </div>
      </div>
    </div>
  );
}
