import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import PhotoUpload from "../components/PhotoUpload.jsx";
import LocationPicker from "../components/LocationPicker.jsx";

const CATEGORIES = ["Pothole", "Garbage", "Streetlight", "Water Leakage", "Sewage", "Road Damage", "Public Property Damage", "Other"];

export default function ReportIssue() {
  const { addPoints } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [photo, setPhoto] = useState("");
  const [location, setLocation] = useState(null);

  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // AI category suggestion — debounced as the user types
  useEffect(() => {
    if (!title.trim()) {
      setAiSuggestion(null);
      return;
    }
    const t = setTimeout(async () => {
      const { data } = await api.post("/issues/classify-category", { title, description });
      setAiSuggestion(data);
      if (!category && data.matched) setCategory(data.category);
    }, 500);
    return () => clearTimeout(t);
  }, [title, description]);

  // AI duplicate detection — whenever category + location are both set
  useEffect(() => {
    if (!category || !location) {
      setDuplicates([]);
      return;
    }
    setCheckingDuplicates(true);
    const t = setTimeout(async () => {
      const { data } = await api.post("/issues/check-duplicates", { category, location });
      setDuplicates(data.duplicates || []);
      setCheckingDuplicates(false);
    }, 400);
    return () => clearTimeout(t);
  }, [category, location]);

  const handleUpvoteDuplicate = async (id) => {
    await api.post(`/issues/${id}/upvote`);
    navigate(`/issues/${id}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!location) {
      setError("Please set the issue location on the map");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/issues", { title, description, category, photo, location });
      addPoints(5);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit report");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell narrow">
      <h1 className="page-title">Report an issue</h1>
      <p className="page-sub">A few details help authorities act faster — it takes under a minute.</p>

      <form className="report-form" onSubmit={handleSubmit}>
        {error && <div className="auth-error">{error}</div>}

        <label>What's the issue?</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Large pothole outside 4th cross road" />

        <label>Description (optional)</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Any extra detail that helps..." />

        {aiSuggestion && (
          <div className="ai-suggestion-box">
            <span>◆</span>
            <span>
              AI suggests category <b>{aiSuggestion.category}</b>
              <span className="ai-reason"> ({Math.round(aiSuggestion.confidence * 100)}% confidence) — you can change it below</span>
            </span>
          </div>
        )}

        <label>Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} required>
          <option value="">Select a category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <label>Photo (optional but recommended)</label>
        <PhotoUpload value={photo} onChange={setPhoto} />

        <label>Location</label>
        <LocationPicker value={location ? [location.lat, location.lng] : null} onChange={setLocation} />

        {checkingDuplicates && <p className="checking-text">Checking for similar reports nearby...</p>}

        {duplicates.length > 0 && (
          <div className="duplicate-warning">
            <p><strong>{duplicates.length} similar issue{duplicates.length > 1 ? "s" : ""}</strong> already reported nearby. Consider upvoting instead of creating a duplicate:</p>
            {duplicates.map((d) => (
              <div key={d._id} className="duplicate-item">
                <span>{d.title} · {d.distanceMeters}m away · {d.upvoteCount} upvotes</span>
                <button type="button" className="btn-ghost small" onClick={() => handleUpvoteDuplicate(d._id)}>Upvote this instead</button>
              </div>
            ))}
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit report"}
        </button>
      </form>
    </div>
  );
}
