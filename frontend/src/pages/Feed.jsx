import React, { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import IssueCard from "../components/IssueCard.jsx";

const STATUS_FILTERS = ["All", "Reported", "Acknowledged", "In Progress", "Resolved"];

export default function Feed() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIssues();
  }, [statusFilter]);

  const fetchIssues = async () => {
    setLoading(true);
    const params = statusFilter !== "All" ? { status: statusFilter } : {};
    const { data } = await api.get("/issues", { params });
    setIssues(data);
    setLoading(false);
  };

  const handleUpvote = async (id) => {
    const { data } = await api.post(`/issues/${id}/upvote`);
    setIssues((prev) => prev.map((i) => (i._id === id ? data : i)));
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Neighborhood Feed</h1>
          <p className="page-sub">See what's been reported nearby, and add your voice by upvoting.</p>
        </div>
      </div>

      <div className="filter-row">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            className={s === statusFilter ? "filter-chip active" : "filter-chip"}
            onClick={() => setStatusFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="loading-text">Loading issues...</p>
      ) : issues.length === 0 ? (
        <p className="empty-text">No issues found for this filter. Be the first to report one!</p>
      ) : (
        <div className="issue-grid">
          {issues.map((issue) => (
            <IssueCard key={issue._id} issue={issue} onUpvote={handleUpvote} currentUserId={user?._id} />
          ))}
        </div>
      )}
    </div>
  );
}
