import React, { useState } from "react";
import { Loader2, Eye, EyeOff } from "lucide-react";

/**
 * LoginScreen
 * -----------
 * Talks to the real backend: POST {API_BASE}/auth/login with { email, password }.
 *
 * Role handling: your backend may not return a `role` field yet. This
 * component checks several common shapes (`role`, `data.role`, `user.role`)
 * and falls back to "user" (the lower-privilege view) if none is present —
 * safer than silently defaulting to admin. Once your /auth/login response
 * shape is finalized, just adjust `extractRole()` below to match it exactly.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

function extractRole(payload) {
  // Adjust this if your backend nests the role differently, e.g.
  // payload.user.role, payload.data.user.role, payload.account.type, etc.
  return (
    payload?.role ||
    payload?.user?.role ||
    payload?.data?.role ||
    payload?.data?.user?.role ||
    "user" // safe default until the backend confirms a role field
  );
}

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.message || "Incorrect email or password.");
      }

      const data = await res.json();
      const role = extractRole(data);
      const user = data.user || data.data?.user || data;

      onLogin({ ...user, role, token: data.access_token || data.token });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      {/* Left — editorial panel */}
      <div style={styles.panel}>
        <div style={styles.brandRow}>
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <rect width="26" height="26" rx="6" fill="#13182B" />
            <path d="M8 13a5 5 0 1 0 5-5" stroke="#C9A961" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="13" cy="8" r="1.4" fill="#C9A961" />
          </svg>
          <span style={styles.brandName}>CanvasPlus</span>
        </div>

        <div style={styles.illustrationWrap}>
          <RosterMark />
        </div>
      </div>

      {/* Right — form */}
      <div style={styles.formSide}>
        <div style={styles.formCard}>
          <form onSubmit={handleSubmit}>
            <label style={styles.label} htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@canvasplus.com"
              autoComplete="email"
              required
              style={styles.input}
              onFocus={(e) => (e.target.style.borderColor = "#13182B")}
              onBlur={(e) => (e.target.style.borderColor = "#E4E1D8")}
            />

            <label style={{ ...styles.label, marginTop: 18 }} htmlFor="password">Password</label>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                style={{ ...styles.input, paddingRight: 42 }}
                onFocus={(e) => (e.target.style.borderColor = "#13182B")}
                onBlur={(e) => (e.target.style.borderColor = "#E4E1D8")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={styles.eyeButton}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {error && <div style={styles.errorBox}>{error}</div>}

            <button type="submit" disabled={loading} style={styles.submitButton}>
              {loading ? (
                <>
                  <Loader2 size={16} style={{ animation: "spin 0.8s linear infinite" }} />
                  Signing in
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        input::placeholder { color: #A6A99C; }
        @media (max-width: 880px) {
          .cp-login-panel { display: none !important; }
        }
      `}</style>
    </div>
  );
}

/**
 * Quiet line-art mark — built from the product's real concepts (a roster
 * of records syncing outward) rather than a generic illustration.
 */
function RosterMark() {
  return (
    <svg width="100%" height="170" viewBox="0 0 360 170" fill="none">
      {/* roster rows */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0, ${i * 34})`}>
          <circle cx="14" cy="14" r="6" stroke="#C9C6B8" strokeWidth="1.3" fill="none" />
          <line x1="34" y1="10" x2="150" y2="10" stroke="#D8D5C8" strokeWidth="2" strokeLinecap="round" />
          <line x1="34" y1="18" x2="100" y2="18" stroke="#E4E1D8" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}

      {/* sync arrow bridging to the right side */}
      <line x1="200" y1="68" x2="300" y2="68" stroke="#C9A961" strokeWidth="1.4" strokeDasharray="3 4" />
      <circle cx="300" cy="68" r="3" fill="#C9A961" />

      {/* destination node */}
      <rect x="318" y="50" width="36" height="36" rx="8" stroke="#13182B" strokeWidth="1.6" fill="none" />
      <path d="M330 68a6 6 0 1 0 6-6" stroke="#13182B" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    background: "#FAFAF8",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  panel: {
    flex: "0 0 42%",
    background: "#F3F1E9",
    borderRight: "1px solid #E4E1D8",
    padding: "56px 52px",
    display: "flex",
    flexDirection: "column",
  },
  brandRow: { display: "flex", alignItems: "center", gap: 10 },
  brandName: { fontSize: 15, fontWeight: 600, color: "#13182B", letterSpacing: "-0.01em" },
  illustrationWrap: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  formSide: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  formCard: { width: "100%", maxWidth: 360 },
  label: { display: "block", fontSize: 12.5, fontWeight: 600, color: "#3B3F4F", marginBottom: 7 },
  input: {
    width: "100%",
    padding: "11px 14px",
    fontSize: 14.5,
    border: "1.5px solid #E4E1D8",
    borderRadius: 8,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    background: "#fff",
    color: "#13182B",
    transition: "border-color 0.15s",
  },
  eyeButton: {
    position: "absolute",
    right: 12,
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#9398A8",
    padding: 4,
    display: "flex",
  },
  errorBox: {
    fontSize: 13,
    color: "#9A3B3B",
    background: "#FBEFEF",
    border: "1px solid #EFD6D6",
    borderRadius: 7,
    padding: "9px 12px",
    marginTop: 16,
  },
  submitButton: {
    width: "100%",
    marginTop: 24,
    padding: "12px 0",
    background: "#13182B",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 14.5,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
};
