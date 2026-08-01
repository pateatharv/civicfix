import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Feed from "./pages/Feed.jsx";
import MapView from "./pages/MapView.jsx";
import ReportIssue from "./pages/ReportIssue.jsx";
import IssueDetail from "./pages/IssueDetail.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import HelpManual from "./pages/HelpManual.jsx";

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AuthorityRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "authority") return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><Feed /></PrivateRoute>} />
        <Route path="/map" element={<PrivateRoute><MapView /></PrivateRoute>} />
        <Route path="/report" element={<PrivateRoute><ReportIssue /></PrivateRoute>} />
        <Route path="/issues/:id" element={<PrivateRoute><IssueDetail /></PrivateRoute>} />
        <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
        <Route path="/help" element={<PrivateRoute><HelpManual /></PrivateRoute>} />
        <Route path="/admin" element={<AuthorityRoute><AdminDashboard /></AuthorityRoute>} />
      </Routes>
    </>
  );
}
