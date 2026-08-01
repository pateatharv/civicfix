import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { StatusBadge, PriorityBadge, CategoryBadge } from "../components/Badges.jsx";

export default function AdminDashboard() {
  const [queue, setQueue] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/issues/meta/priority-queue"),
      api.get("/issues/meta/stats"),
    ]).then(([q, s]) => {
      setQueue(q.data);
      setStats(s.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="page-shell"><p className="loading-text">Loading dashboard...</p></div>;

  return (
    <div className="page-shell">
      <h1 className="page-title">Authority Dashboard</h1>
      <p className="page-sub">Issues ranked by AI priority score — severity, community demand, and time open.</p>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-label">Total issues</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Open</div>
          <div className="stat-value">{stats.total - (stats.byStatus.Resolved || 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Resolved</div>
          <div className="stat-value">{stats.byStatus.Resolved || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg resolution time</div>
          <div className="stat-value">{stats.avgResolutionDays}d</div>
        </div>
      </div>

      <div className="admin-grid">
        <div className="panel">
          <h3>By category</h3>
          {Object.entries(stats.byCategory).map(([cat, count]) => (
            <div key={cat} className="bar-row">
              <span className="bar-label">{cat}</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(count / stats.total) * 100}%` }}></div></div>
              <span className="bar-val">{count}</span>
            </div>
          ))}
        </div>
        <div className="panel">
          <h3>By status</h3>
          {Object.entries(stats.byStatus).map(([st, count]) => (
            <div key={st} className="bar-row">
              <span className="bar-label">{st}</span>
              <div className="bar-track"><div className="bar-fill status-fill" style={{ width: `${(count / stats.total) * 100}%` }}></div></div>
              <span className="bar-val">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <h2 className="section-title">Priority queue</h2>
      <div className="queue-table">
        <div className="queue-head">
          <span>Issue</span><span>Category</span><span>Status</span><span>Upvotes</span><span>Priority</span>
        </div>
        {queue.map((issue) => (
          <Link to={`/issues/${issue._id}`} key={issue._id} className="queue-row">
            <span className="queue-title">{issue.title}</span>
            <span><CategoryBadge category={issue.category} /></span>
            <span><StatusBadge status={issue.status} /></span>
            <span>{issue.upvotes?.length || 0}</span>
            <span><PriorityBadge tier={issue.priorityTier} /></span>
          </Link>
        ))}
        {queue.length === 0 && <p className="empty-text">No open issues — great work!</p>}
      </div>
    </div>
  );
}
