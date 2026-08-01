import React from "react";

export function StatusBadge({ status }) {
  const map = {
    "Reported": "status-reported",
    "Acknowledged": "status-acknowledged",
    "In Progress": "status-progress",
    "Resolved": "status-resolved",
  };
  return <span className={`badge ${map[status] || ""}`}>{status}</span>;
}

export function PriorityBadge({ tier }) {
  const map = {
    "Low": "priority-low",
    "Medium": "priority-medium",
    "High": "priority-high",
    "Critical": "priority-critical",
  };
  return <span className={`badge ${map[tier] || ""}`}>{tier} priority</span>;
}

export function CategoryBadge({ category }) {
  return <span className="badge category-badge">{category}</span>;
}
