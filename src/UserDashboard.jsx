import React, { useState, useEffect } from "react";
import { LogOut, Loader2, BookOpen, Award, TrendingUp, GraduationCap } from "lucide-react";
import { fetchMyProgress, CourseRow, LearningButton } from "./progressData";

/**
 * UserDashboard
 * -------------
 * Restyled to match CanvasPlus's existing product UI (white background,
 * breadcrumb header, navy/green accents) rather than the editorial
 * login-page palette. Shown when role !== "admin" (App.jsx routing).
 * Shows only the logged-in user's own progress — never anyone else's.
 * Backed by fetchMyProgress(user) in progressData.jsx — calls the real
 * backend: GET /users/:id/progress.
 */

const NAVY = "#13182B";
const BORDER = "#E7E7E5";
const MUTED = "#7B7F8C";

export default function UserDashboard({ user, onLogout }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyProgress(user)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Could not load your progress.");
        setLoading(false);
      });
  }, [user]);

  return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      {/* Top bar */}
      <div style={{ borderBottom: `1px solid ${BORDER}`, padding: "14px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: NAVY, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#fff", fontSize: 12 }}>
            C+
          </div>
          <span style={{ fontSize: 14.5, fontWeight: 600, color: NAVY }}>CanvasPlus</span>
          <span style={{ fontSize: 13, color: "#C9CACB", margin: "0 4px" }}>/</span>
          <span style={{ fontSize: 13.5, color: MUTED, fontWeight: 500 }}>My learning</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <LearningButton user={user} compact />
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: NAVY, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11.5, fontWeight: 600 }}>
            {(user.initials || user.name?.slice(0, 2) || "?").toUpperCase()}
          </div>
          <button onClick={onLogout} title="Sign out" style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}>
            <LogOut size={16} />
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 24px 60px" }}>
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: 21, fontWeight: 700, color: NAVY, margin: 0 }}>
            Welcome back, {user.name?.split(" ")[0]}
          </h1>
          <p style={{ fontSize: 13.5, color: MUTED, marginTop: 6 }}>
            Your training progress, synced from Moodle
          </p>
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: MUTED, fontSize: 13.5, padding: "36px 0", justifyContent: "center" }}>
            <Loader2 size={16} style={{ animation: "spin 0.8s linear infinite" }} />
            Fetching your progress from Moodle...
          </div>
        ) : error ? (
          <div style={{ padding: "20px 16px", border: `1px solid ${BORDER}`, borderRadius: 10, color: "#9A3B3B", fontSize: 13.5, background: "#FBEFEF" }}>
            {error}
          </div>
        ) : (
          <>
            {data.message && (
              <div style={{ padding: "10px 14px", border: `1px solid ${BORDER}`, borderRadius: 8, color: MUTED, fontSize: 13, background: "#FAFAF9", marginBottom: 16 }}>
                {data.message}
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 22 }}>
              {[
                { label: "Overall completion", value: `${data.overallCompletion}%`, Icon: TrendingUp },
                { label: "Completed", value: data.coursesCompleted, Icon: Award },
                { label: "In progress", value: data.coursesInProgress, Icon: BookOpen },
                { label: "Total courses", value: data.coursesTotal, Icon: GraduationCap },
              ].map((s) => (
                <div key={s.label} style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 10, padding: "13px 14px" }}>
                  <s.Icon size={15} color={MUTED} strokeWidth={2} />
                  <div style={{ fontSize: 19, fontWeight: 700, color: NAVY, marginTop: 7 }}>{s.value}</div>
                  <div style={{ fontSize: 10.5, color: MUTED, marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ fontSize: 12, fontWeight: 600, color: MUTED, letterSpacing: "0.03em", marginBottom: 10 }}>
              YOUR COURSES
            </div>
            <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 10, padding: "4px 18px" }}>
              {data.courses.length === 0 ? (
                <div style={{ padding: "20px 4px", color: MUTED, fontSize: 13 }}>
                  No courses enrolled yet.
                </div>
              ) : (
                data.courses.map((c) => <CourseRow key={c.id} course={c} />)
              )}
            </div>
          </>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
