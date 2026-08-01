import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <span className="brand-mark">CivicFix</span>
        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>Feed</NavLink>
          <NavLink to="/map" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>Map</NavLink>
          <NavLink to="/report" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>Report Issue</NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>Leaderboard</NavLink>
          {user.role === "authority" && (
            <NavLink to="/admin" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>Admin</NavLink>
          )}
          <NavLink to="/help" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>Help</NavLink>
        </div>
        <div className="nav-user">
          <span className="nav-points" title="Civic points">★ {user.points ?? 0}</span>
          <span className={`role-chip role-${user.role}`}>{user.role === "authority" ? "Authority" : "Public"}</span>
          <button className="btn-ghost small" onClick={handleLogout}>Log out</button>
        </div>
      </div>
    </nav>
  );
}
