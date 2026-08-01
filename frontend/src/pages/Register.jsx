import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("public");
  const [department, setDepartment] = useState("");
  const [authorityCode, setAuthorityCode] = useState("");
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register({ name, email, password, role, department, authorityCode });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1 className="brand-mark">CivicFix</h1>
        <p className="auth-sub">Create your account</p>
        {error && <div className="auth-error">{error}</div>}

        <label>I am a...</label>
        <div className="role-toggle">
          <button type="button" className={role === "public" ? "role-btn active" : "role-btn"} onClick={() => setRole("public")}>
            Resident (Public)
          </button>
          <button type="button" className={role === "authority" ? "role-btn active" : "role-btn"} onClick={() => setRole("authority")}>
            Authority / Moderator
          </button>
        </div>

        <label>Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" />
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="At least 6 characters" />

        {role === "authority" && (
          <>
            <label>Department / Ward</label>
            <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Ward 12 Sanitation" />
            <label>Authority invite code</label>
            <input type="text" value={authorityCode} onChange={(e) => setAuthorityCode(e.target.value)} required placeholder="Provided by your administrator" />
          </>
        )}

        <button type="submit" className="btn-primary">Create account</button>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
