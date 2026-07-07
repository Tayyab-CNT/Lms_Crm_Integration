import React, { useState, useEffect } from "react";
import LoginScreen from "./LoginScreen";
import AdminDashboard from "./AdminDashboard";
// import UserProgressPage from "./UserProgressPage";
import UserDashboard from "./UserDashboard";

const SESSION_KEY = "cp_session";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Restore session on page load/refresh so the user isn't logged out
  // every time they reload. Swap sessionStorage for localStorage if you
  // want the session to survive closing the tab entirely.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) setUser(JSON.parse(saved));
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
    } finally {
      setCheckingSession(false);
    }
  }, []);

  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(loggedInUser));
  }

  function handleLogout() {
    setUser(null);
    sessionStorage.removeItem(SESSION_KEY);
  }

  if (checkingSession) return null; // avoids a login-screen flash on refresh

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // Role-based routing — the only place this decision is made.
  // Both "admin" and "manager" see the team-progress view (the backend's
  // getVisibleUsers/team-progress already scopes it correctly per role —
  // admin sees everyone, manager sees only their own reportees). Only
  // "agent" (no one below them) gets the personal-progress-only view.
  if (user.role === "admin" || user.role === "manager") {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  return <UserDashboard user={user} onLogout={handleLogout} />;
}
