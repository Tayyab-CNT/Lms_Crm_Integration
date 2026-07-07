import React, { useState } from "react";
import { GraduationCap, ArrowUpRight, Loader2, CheckCircle2, Circle, Clock } from "lucide-react";

/**
 * progressData.jsx
 * ----------------
 * Talks to the real CRM backend (NestJS) for Moodle-sourced course progress.
 * Used by both AdminDashboard (sees every reportee) and UserDashboard
 * (sees only self) — both still import fetchMyProgress / fetchTeamProgress
 * with the same names and the same returned shape as before; only the
 * implementation changed from mock setTimeout data to real fetch() calls.
 *
 * Real backend endpoints used:
 *   GET {API_BASE}/users/:id/progress    -> one user's progress (id from logged-in user)
 *   GET {API_BASE}/users/team-progress   -> array of every visible user's progress
 *
 * Backend response shape (per user), as actually returned by users.service.ts:
 *   {
 *     name, email, role, moodleUserId,
 *     courses: [{ courseId, courseName, completed, progressPercent,
 *                 totalActivities, completedActivities,
 *                 grade, gradeFormatted, error? }],
 *     message?  // present when moodle_user_id is null (never synced)
 *   }
 *
 * That shape is adapted below into the ProgressPayload shape the dashboards
 * already render:
 *   {
 *     overallCompletion: number,
 *     coursesCompleted: number,
 *     coursesInProgress: number,
 *     coursesTotal: number,
 *     courses: [{ id, name, category, status, progress, grade, completedOn, activities: [{name, done}] }]
 *   }
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

function authHeaders(user) {
  return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
}

async function getJson(path, user) {
  const res = await fetch(`${API_BASE}${path}`, { headers: authHeaders(user) });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.message || `Request failed (${res.status})`);
  }
  return res.json();
}

// Backend doesn't send a "category" — derive a readable placeholder so the
// existing CourseRow pill still has something sensible to show.
function inferCategory() {
  return "Course";
}

// Backend doesn't break completion down into named modules — it only gives
// totalActivities/completedActivities counts. Build a generic activity list
// from those counts so CourseRow's expand-to-see-activities view still works.
function buildActivityList(totalActivities = 0, completedActivities = 0) {
  if (!totalActivities) return [];
  return Array.from({ length: totalActivities }, (_, i) => ({
    name: `Activity ${i + 1}`,
    done: i < completedActivities,
  }));
}

// Converts ONE backend progress payload (the shape returned by
// GET /users/:id/progress, or one entry of GET /users/team-progress)
// into the ProgressPayload shape the dashboards render.
function adaptProgress(backendData) {
  const rawCourses = backendData?.courses ?? [];

  const courses = rawCourses.map((c) => {
    const progress = c.progressPercent ?? 0;
    const status =
      c.completed || progress === 100
        ? "completed"
        : progress === 0
        ? "not_started"
        : "in_progress";

    return {
      id: c.courseId,
      name: c.courseName,
      category: inferCategory(),
      status,
      progress,
      // c.grade is already a normalized 0-100 percentage from the backend
      // (backend accounts for whatever raw scale the course/quiz uses, e.g.
      // a score out of 10 — it is NOT graderaw straight from Moodle).
      grade:
        c.grade !== null && c.grade !== undefined
          ? `${c.grade}%`
          : c.gradeFormatted ?? "—",
      gradeRaw: c.gradeRaw ?? null,
      gradeMax: c.gradeMax ?? null,
      completedOn: null, // backend has no completion-date data yet
      activities: buildActivityList(c.totalActivities, c.completedActivities),
      error: c.error,
    };
  });

  const coursesCompleted = courses.filter((c) => c.status === "completed").length;
  const coursesInProgress = courses.filter((c) => c.status === "in_progress").length;
  const overallCompletion = courses.length
    ? Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / courses.length)
    : 0;

  return {
    overallCompletion,
    coursesCompleted,
    coursesInProgress,
    coursesTotal: courses.length,
    courses,
    message: backendData?.message, // e.g. "Moodle account abhi sync nahi hua"
  };
}

// GET /users/:id/progress for the currently logged-in user.
// `user` must be the object stored at login (has .id and .token).
export async function fetchMyProgress(user) {
  const data = await getJson(`/users/${user.id}/progress`, user);
  return adaptProgress(data);
}

// GET /users/team-progress — backend already filters this to whatever the
// current role is allowed to see (admin: everyone, manager: own reportees).
export async function fetchTeamProgress(user) {
  const rows = await getJson(`/users/team-progress`, user);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    manager_id: row.manager_id,
    initials: (row.name || "?")
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    ...adaptProgress(row),
  }));
}

export function StatusBadge({ status }) {
  const map = {
    completed: { label: "Completed", color: "#15803D", bg: "#E7F5EC", Icon: CheckCircle2 },
    in_progress: { label: "In progress", color: "#475067", bg: "#F0F1ED", Icon: Clock },
    not_started: { label: "Not started", color: "#7B7F8C", bg: "#F4F4F2", Icon: Circle },
  };
  const { label, color, bg, Icon } = map[status];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11.5, fontWeight: 600, color, background: bg, padding: "3px 9px", borderRadius: 6 }}>
      <Icon size={12} strokeWidth={2.4} />
      {label}
    </span>
  );
}

export function CourseRow({ course }) {
  const [open, setOpen] = useState(false);
  const barColor = course.status === "completed" ? "#15803D" : course.status === "in_progress" ? "#13182B" : "#DDDDD8";

  return (
    <div style={{ borderBottom: "1px solid #F0F0EE" }}>
      <div
        onClick={() => setOpen(!open)}
        style={{ padding: "14px 4px", cursor: "pointer", display: "flex", alignItems: "center", gap: 16 }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 5 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#13182B" }}>{course.name}</span>
            <span style={{ fontSize: 10.5, color: "#7B7F8C", background: "#F4F4F2", padding: "2px 7px", borderRadius: 5 }}>{course.category}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: "0 0 140px", height: 5, background: "#EFEFEC", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ width: `${course.progress}%`, height: "100%", background: barColor, borderRadius: 4 }} />
            </div>
            <span style={{ fontSize: 11.5, color: "#7B7F8C", fontWeight: 500 }}>{course.progress}%</span>
          </div>
        </div>

        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <StatusBadge status={course.status} />
          {course.status === "completed" && (
            <div style={{ fontSize: 11, color: "#7B7F8C", marginTop: 5 }}>
              Grade {course.grade}
              {course.gradeRaw !== null && course.gradeMax !== null
                ? ` (${course.gradeRaw}/${course.gradeMax})`
                : ""}
            </div>
          )}
        </div>
      </div>

      {open && (
        <div style={{ padding: "2px 4px 14px 4px" }}>
          {course.activities.map((act) => (
            <div key={act.name} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", fontSize: 12.5 }}>
              {act.done ? (
                <CheckCircle2 size={14} color="#15803D" strokeWidth={2.2} />
              ) : (
                <Circle size={14} color="#DDDDD8" strokeWidth={2.2} />
              )}
              <span style={{ color: act.done ? "#33363F" : "#7B7F8C" }}>{act.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Shared "Learning" SSO-launch button. Same button used on both
 * dashboards: calls the real backend -> GET /users/lms/launch ->
 * backend asks Moodle for a one-time auth_userkey login URL ->
 * we redirect a tab there.
 *
 * The tab is opened synchronously inside the click handler (before the
 * fetch resolves) because browsers block window.open() calls made from
 * inside an async callback/setTimeout — only a direct click-handler call
 * is guaranteed not to be treated as a popup. We navigate that already-open
 * tab to the real URL once the backend responds.
 */
export function LearningButton({ user, compact }) {
  const [state, setState] = useState("idle"); // idle | requesting | error
  const [error, setError] = useState("");

  function handleClick() {
    setState("requesting");
    setError("");

    // Open the tab NOW (synchronously, inside the click) — about:blank
    // until the real URL is ready, so popup blockers don't kill it.
    const win = window.open("about:blank", "_blank");

    fetch(`${API_BASE}/users/lms/launch`, { headers: authHeaders(user) })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body?.message || "Could not get a Moodle login link.");
        }
        return res.json();
      })
      .then(({ redirectUrl }) => {
        if (win) {
          win.location.href = redirectUrl;
        } else {
          // Popup was blocked despite the synchronous open — fall back
          // to navigating the current tab instead of losing the link.
          window.location.href = redirectUrl;
        }
        setState("idle");
      })
      .catch((err) => {
        if (win) win.close();
        setError(err.message || "Could not open Moodle.");
        setState("error");
      });
  }

  const isBusy = state === "requesting";

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={isBusy}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          justifyContent: compact ? "flex-start" : "space-between",
          width: compact ? "auto" : "100%",
          padding: compact ? "8px 13px" : "10px 13px",
          background: "#fff",
          border: "1px solid #13182B",
          borderRadius: 8,
          color: "#13182B",
          fontSize: 13,
          fontWeight: 600,
          cursor: isBusy ? "default" : "pointer",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <GraduationCap size={15} strokeWidth={2} />
          {state === "idle" && "Explore your Courses"}
          {state === "requesting" && "Opening Moodle..."}
          {state === "error" && "Try again"}
        </span>
        {state === "idle" && <ArrowUpRight size={13} strokeWidth={2.2} />}
        {isBusy && <Loader2 size={13} style={{ animation: "spin 0.8s linear infinite" }} />}
      </button>
      {state === "error" && (
        <div style={{ fontSize: 11.5, color: "#9A3B3B", marginTop: 6, lineHeight: 1.4 }}>
          {error}
        </div>
      )}
    </div>
  );
}
