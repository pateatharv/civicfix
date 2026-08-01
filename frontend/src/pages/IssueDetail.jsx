import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import { StatusBadge, PriorityBadge, CategoryBadge } from "../components/Badges.jsx";
import PhotoUpload from "../components/PhotoUpload.jsx";
import { MapContainer, TileLayer, Marker } from "react-leaflet";

const STATUS_STEPS = ["Reported", "Acknowledged", "In Progress", "Resolved"];

export default function IssueDetail() {
  const { id } = useParams();
  const { user, addPoints } = useAuth();
  const [issue, setIssue] = useState(null);
  const [comment, setComment] = useState("");
  const [resolutionPhoto, setResolutionPhoto] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const fetchIssue = async () => {
    const { data } = await api.get(`/issues/${id}`);
    setIssue(data);
  };

  const handleUpvote = async () => {
    const { data } = await api.post(`/issues/${id}/upvote`);
    setIssue(data);
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setPosting(true);
    const { data } = await api.post(`/issues/${id}/comments`, { text: comment });
    setIssue(data);
    setComment("");
    addPoints(1);
    setPosting(false);
  };

  const handleStatusChange = async (status) => {
    const payload = { status };
    if (status === "Resolved") {
      if (!resolutionPhoto) {
        alert("Please attach a resolution photo before marking this Resolved.");
        return;
      }
      payload.resolutionPhoto = resolutionPhoto;
    }
    const { data } = await api.put(`/issues/${id}/status`, payload);
    setIssue(data);
  };

  if (!issue) return <div className="page-shell"><p className="loading-text">Loading...</p></div>;

  const upvoted = issue.upvotes?.some((u) => (u._id || u) === user?._id);

  return (
    <div className="page-shell narrow">
      <div className="detail-header">
        <CategoryBadge category={issue.category} />
        <StatusBadge status={issue.status} />
        <PriorityBadge tier={issue.priorityTier} />
      </div>

      <h1 className="page-title">{issue.title}</h1>
      <p className="issue-meta">Reported by {issue.reporter?.name} · {new Date(issue.createdAt).toLocaleDateString()} · {issue.daysOpen} day(s) open</p>

      {issue.photo && <img src={issue.photo} alt={issue.title} className="detail-photo" />}
      {issue.description && <p className="detail-desc">{issue.description}</p>}

      <div className="map-frame" style={{ marginBottom: "20px" }}>
        <MapContainer center={[issue.location.lat, issue.location.lng]} zoom={16} style={{ height: "220px", width: "100%", borderRadius: "10px" }} scrollWheelZoom={false}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[issue.location.lat, issue.location.lng]} />
        </MapContainer>
      </div>

      <button className={`upvote-btn ${upvoted ? "upvoted" : ""}`} onClick={handleUpvote}>
        ▲ {issue.upvotes?.length || 0} upvote{issue.upvotes?.length === 1 ? "" : "s"}
      </button>

      {issue.resolutionPhoto && (
        <div className="resolution-block">
          <h3>✔ Resolved — proof of fix</h3>
          <img src={issue.resolutionPhoto} alt="resolution proof" className="detail-photo" />
        </div>
      )}

      {user.role === "authority" && issue.status !== "Resolved" && (
        <div className="authority-panel">
          <h3>Authority controls</h3>
          <div className="status-steps">
            {STATUS_STEPS.map((s) => (
              <button
                key={s}
                className={s === issue.status ? "status-step active" : "status-step"}
                onClick={() => handleStatusChange(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <label>Resolution photo (required to mark Resolved)</label>
          <PhotoUpload value={resolutionPhoto} onChange={setResolutionPhoto} label="Upload proof of resolution" />
        </div>
      )}

      <div className="comments-section">
        <h3>Discussion ({issue.comments?.length || 0})</h3>
        <form onSubmit={handleComment} className="comment-form">
          <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add an update or ask a question..." />
          <button type="submit" className="btn-primary small" disabled={posting}>Post</button>
        </form>
        <div className="comment-list">
          {issue.comments?.slice().reverse().map((c, i) => (
            <div key={i} className="comment-item">
              <span className="comment-author">{c.userName}</span>
              <span className="comment-text">{c.text}</span>
              <span className="comment-date">{new Date(c.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
          {(!issue.comments || issue.comments.length === 0) && <p className="empty-text">No comments yet.</p>}
        </div>
      </div>
    </div>
  );
}
