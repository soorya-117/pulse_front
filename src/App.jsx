import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api } from "./services/api.js";
import AuthPage from "./pages/AuthPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("pulseworks-token");
    if (!token) {
      setLoading(false);
      return;
    }

    api("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  function handleLogin(result) {
    localStorage.setItem("pulseworks-token", result.token);
    setUser(result.user);
  }

  async function handleLogout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // Ignore logout errors if token already expired
    }
    localStorage.removeItem("pulseworks-token");
    setUser(null);
  }

  if (loading) {
    return <div className="loading-screen">Loading your workspace...</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/tasks" replace /> : <AuthPage mode="login" onLogin={handleLogin} />}
      />
      <Route
        path="/signup"
        element={user ? <Navigate to="/tasks" replace /> : <AuthPage mode="signup" onLogin={handleLogin} />}
      />
      <Route
        path="/tasks"
        element={user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to={user ? "/tasks" : "/login"} replace />} />
    </Routes>
  );
}
