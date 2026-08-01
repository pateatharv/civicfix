import React, { useEffect, useState } from "react";
import api from "../api";

export default function Leaderboard() {
  const [top, setTop] = useState([]);

  useEffect(() => {
    api.get("/issues/meta/leaderboard").then(({ data }) => setTop(data));
  }, []);

  return (
    <div className="page-shell narrow">
      <h1 className="page-title">Civic Leaderboard</h1>
      <p className="page-sub">Points for reporting issues, discussing them, and getting them resolved.</p>

      <div className="leaderboard-list">
        {top.map((u, i) => (
          <div key={u._id} className="leaderboard-row">
            <span className="lb-rank">{i + 1}</span>
            <span className="lb-name">{u.name}</span>
            <span className="lb-points">★ {u.points}</span>
          </div>
        ))}
        {top.length === 0 && <p className="empty-text">No reports yet — be the first!</p>}
      </div>

      <div className="points-legend panel">
        <h3>How points work</h3>
        <ul>
          <li>+5 for reporting a new issue</li>
          <li>+1 for adding a comment</li>
          <li>+10 bonus when your reported issue gets marked Resolved</li>
        </ul>
      </div>
    </div>
  );
}
