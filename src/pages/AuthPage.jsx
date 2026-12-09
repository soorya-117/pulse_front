import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api.js";

export default function AuthPage({ mode, onLogin }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setError("");
  }, [mode]);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const payload = isSignup ? { name, email, password } : { email, password };
      const result = await api("/auth/" + mode, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      onLogin(result);
      navigate("/tasks", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand">
          pulseworks<span>.</span>
        </div>
        <h1>{isSignup ? "Create an account" : "Welcome back"}</h1>
        <p className="subtitle">
          {isSignup ? "Register to start managing your tasks." : "Sign in to view your task dashboard."}
        </p>

        {error && <div className="alert">{error}</div>}

        <form className="form" onSubmit={handleSubmit}>
          {isSignup && (
            <label className="field">
              Full Name
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
              />
            </label>
          )}

          <label className="field">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className="field">
            Password
            <input
              type="password"
              required
              minLength={isSignup ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isSignup ? "At least 8 characters" : "Enter your password"}
            />
          </label>

          <button type="submit" className="btn btn-primary btn-full" disabled={busy}>
            {busy ? "Please wait..." : isSignup ? "Register" : "Log In"}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Register"}</Link>
        </p>
      </div>
    </div>
  );
}
