import React, { useState, useEffect } from "react";
import LoginScreen from "./LoginScreen";
import AdminDashboard from "./AdminDashboard";
import UserDashboard from "./UserDashboard";

const SESSION_KEY = "cp_session";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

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

  if (checkingSession) return null;

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (user.role === "admin" || user.role === "manager") {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  return <UserDashboard user={user} onLogout={handleLogout} />;
}