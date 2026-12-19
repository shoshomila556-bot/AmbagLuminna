import { useState } from "react";
import { API_URL } from "../config";

const TEST_ACCOUNTS = [
  { role: "Admin", user: "admin", pass: "admin@123" },
  { role: "Staff", user: "staff01", pass: "staff@123" },
  { role: "Donor", user: "donor01", pass: "donor@123" },
];

export default function LoginView({ onSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/auth.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok && data.ok) {
        localStorage.setItem("ambag_session", JSON.stringify(data.account));
        onSuccess(data.account);
      } else {
        setErrorMsg(data.error || "Login failed.");
      }
    } catch {
      setErrorMsg("Network error: make sure Apache & MySQL are running.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="panel auth-card">
        <h1>AmbagLumina</h1>
        <p className="muted">Donation Drive Tracker — Sign in to continue</p>

        {errorMsg && <div className="alert error">{errorMsg}</div>}

        <form onSubmit={handleLogin}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="e.g. admin, staff01, donor01"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="btn primary full" disabled={submitting}>
            {submitting ? "Logging in..." : "Sign In"}
          </button>
        </form>

        <div className="test-accounts">
          <div className="test-title">Demo Accounts: (Click to fill):</div>
          {TEST_ACCOUNTS.map((acc) => (
            <button
              type="button"
              key={acc.user}
              className="test-row"
              onClick={() => {
                setUsername(acc.user);
                setPassword(acc.pass);
              }}
            >
              <span>
                <strong>{acc.role}:</strong> {acc.user} / {acc.pass}
              </span>
              <span className="fill-tag">Use</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}