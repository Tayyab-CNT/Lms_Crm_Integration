import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutGrid,
  Users,
  Settings,
  LogOut,
  Loader2,
  BookPlus,
  X,
  CheckCircle,
  UserPlus,
  UserCog,
  Eye,
  EyeOff,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  BarChart2,
  BookOpen,
  Circle,
} from "lucide-react";
import { fetchTeamProgress, CourseRow, LearningButton } from "./progressData";

// ─── Design tokens (match screenshot exactly) ────────────────────────────────
const NAVY    = "#13182B";
const BORDER  = "#E8E8E6";
const MUTED   = "#8A8F9D";
const GREEN   = "#22C55E";
const ORANGE  = "#F59E0B";
const RED     = "#EF4444";
const BGPAGE  = "#F7F7F6";
const API     = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

function authHeaders(user) {
  return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
function Sidebar({ user, onLogout, activeView, onNavigate }) {
  // Hierarchy: admin and manager both see sidebar, but items differ
  const navItems = [
    { icon: LayoutGrid, view: "overview", label: "Overview" },
    { icon: Users,      view: "team",     label: "Team"     },
    { icon: BarChart2,  view: "reports",  label: "Reports"  },
    { icon: BookOpen,   view: "courses",  label: "Courses"  },
    { icon: Settings,   view: "settings", label: "Settings" },
  ];

  return (
<div style={{
      width: 220, background: "#fff", borderRight: `1px solid ${BORDER}`,
      padding: "20px 12px", display: "flex", flexDirection: "column",
      height: "100vh", boxSizing: "border-box", flexShrink: 0,
      position: "sticky", top: 0,           // ← yeh 2 lines add karo
      alignSelf: "flex-start",              // ← yeh bhi
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px 28px" }}>
        <div style={{
          width: 32, height: 32, borderRadius: 9, background: NAVY,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 800, color: "#fff", fontSize: 13, letterSpacing: "-0.5px",
        }}>C+</div>
        <span style={{ fontSize: 15, fontWeight: 700, color: NAVY, letterSpacing: "-0.3px" }}>CanvasPlus</span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        {navItems.map(({ icon: Icon, view, label }) => {
          const active = activeView === view;
          return (
            <button
              key={view}
              onClick={() => onNavigate(view)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 12px", borderRadius: 8,
                fontSize: 14, fontWeight: active ? 600 : 500,
                color: active ? NAVY : MUTED,
                background: active ? "#F0F0EE" : "transparent",
                border: "none", cursor: "pointer", textAlign: "left", width: "100%",
              }}
            >
              <Icon size={16} strokeWidth={active ? 2.2 : 1.8} />
              {label}
            </button>
          );
        })}

        {/* External systems */}
        <div style={{ marginTop: 20, paddingTop: 18, borderTop: `1px solid ${BORDER}` }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: "#C0C2C9", letterSpacing: "0.07em", padding: "0 12px 10px", textTransform: "uppercase" }}>
            External Systems
          </div>
          <LearningButton user={user} />
        </div>
      </nav>

      {/* User footer */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 8px 0", borderTop: `1px solid ${BORDER}` }}>
        <div style={{
          width: 34, height: 34, borderRadius: "50%", background: NAVY,
          color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 700, flexShrink: 0,
        }}>
          {(user.initials || user.name?.slice(0, 2) || "?").toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: NAVY, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
          <div style={{ fontSize: 11.5, color: MUTED, textTransform: "capitalize" }}>{user.role}</div>
        </div>
        <button onClick={onLogout} title="Sign out" style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}>
          <LogOut size={15} />
        </button>
      </div>
    </div>
  );
}

// ─── Status pill (matches screenshot colors exactly) ──────────────────────────
function StatusPill({ value }) {
  if (value === 100) return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: "#16A34A", background: "#DCFCE7", padding: "4px 12px", borderRadius: 20 }}>
      <Circle size={6} fill="#16A34A" stroke="none" />Compliant
    </span>
  );
  if (value > 0) return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: "#D97706", background: "#FEF3C7", padding: "4px 12px", borderRadius: 20 }}>
      <Circle size={6} fill="#D97706" stroke="none" />In Progress
    </span>
  );
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: "#6B7280", background: "#F3F4F6", padding: "4px 12px", borderRadius: 20 }}>
      <Circle size={6} fill="#6B7280" stroke="none" />Not Started
    </span>
  );
}

// Status pill for manager header (uses "Good" label when high)
function ManagerStatusPill({ value }) {
  if (value >= 60) return (
    <span style={{ fontSize: 12, fontWeight: 600, color: "#16A34A", background: "#DCFCE7", padding: "4px 12px", borderRadius: 20 }}>Good</span>
  );
  if (value > 0) return (
    <span style={{ fontSize: 12, fontWeight: 600, color: "#D97706", background: "#FEF3C7", padding: "4px 12px", borderRadius: 20 }}>In Progress</span>
  );
  return (
    <span style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", background: "#F3F4F6", padding: "4px 12px", borderRadius: 20 }}>Not Started</span>
  );
}

// ─── Progress bar ─────────────────────────────────────────────────────────────
function ProgressBar({ value, width = 120 }) {
  const color = value === 100 ? GREEN : value >= 60 ? GREEN : value > 0 ? ORANGE : RED;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width, height: 6, background: "#EBEBEA", borderRadius: 4, overflow: "hidden", flexShrink: 0 }}>
        <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.3s ease" }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color: NAVY, minWidth: 38 }}>{value}%</span>
    </div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  { bg: "#DBEAFE", fg: "#1D4ED8" }, { bg: "#FCE7F3", fg: "#BE185D" },
  { bg: "#D1FAE5", fg: "#065F46" }, { bg: "#FEF3C7", fg: "#92400E" },
  { bg: "#EDE9FE", fg: "#5B21B6" }, { bg: "#FEE2E2", fg: "#991B1B" },
];
function Avatar({ initials, size = 34, dark = false }) {
  const hash = (initials || "?").charCodeAt(0) % AVATAR_COLORS.length;
  const { bg, fg } = dark ? { bg: NAVY, fg: "#fff" } : AVATAR_COLORS[hash];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: bg,
      color: fg, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 700, flexShrink: 0, letterSpacing: "0.02em",
    }}>
      {(initials || "?").toUpperCase()}
    </div>
  );
}

// ─── Assign Course Modal ──────────────────────────────────────────────────────
function AssignCourseModal({ user, member, onClose, onSuccess }) {
  const [courses, setCourses] = useState([]);
  const [loadingC, setLoadingC] = useState(true);
  const [selectedId, setSelected] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch(`${API}/users/courses`, { headers: authHeaders(user) })
      .then(r => r.json())
      .then(data => { setCourses(Array.isArray(data) ? data : []); setLoadingC(false); })
      .catch(() => { setErr("Could not load courses from Moodle."); setLoadingC(false); });
  }, [user]);

  async function handleEnroll() {
    if (!selectedId) return;
    setEnrolling(true); setErr("");
    try {
      const res = await fetch(`${API}/users/${member.id}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders(user) },
        body: JSON.stringify({ courseId: Number(selectedId) }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.message || `Error ${res.status}`);
      setDone(true);
      setTimeout(() => { onSuccess(); onClose(); }, 1500);
    } catch (e) {
      setErr(e.message || "Enrollment failed.");
    } finally { setEnrolling(false); }
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 14, padding: "28px", width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.18)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: NAVY }}>Assign Course</div>
            <div style={{ fontSize: 13, color: MUTED, marginTop: 3 }}>to {member.name}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 2, marginTop: 2 }}><X size={18} /></button>
        </div>
        {done ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "16px 0" }}>
            <CheckCircle size={40} color={GREEN} strokeWidth={1.8} />
            <div style={{ fontSize: 15, fontWeight: 600, color: NAVY }}>Course assigned!</div>
            <div style={{ fontSize: 13, color: MUTED }}>Moodle enrolment complete.</div>
          </div>
        ) : (
          <>
            {loadingC ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: MUTED, fontSize: 13, padding: "16px 0" }}>
                <Loader2 size={15} style={{ animation: "spin 0.8s linear infinite" }} /> Loading courses...
              </div>
            ) : (
              <>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: MUTED, display: "block", marginBottom: 6, letterSpacing: "0.05em" }}>SELECT COURSE</label>
                <select value={selectedId} onChange={e => setSelected(e.target.value)}
                  style={{ width: "100%", padding: "10px 12px", border: `1.5px solid ${BORDER}`, borderRadius: 9, fontSize: 13.5, color: NAVY, background: "#fff", outline: "none", marginBottom: 18 }}>
                  <option value="">— choose a course —</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.fullname}</option>)}
                </select>
              </>
            )}
            {err && <div style={{ fontSize: 12.5, color: "#991B1B", background: "#FEE2E2", padding: "9px 12px", borderRadius: 8, marginBottom: 14 }}>{err}</div>}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={onClose} style={{ padding: "9px 18px", border: `1.5px solid ${BORDER}`, borderRadius: 9, background: "#fff", fontSize: 13.5, color: NAVY, cursor: "pointer", fontWeight: 500 }}>Cancel</button>
              <button onClick={handleEnroll} disabled={!selectedId || enrolling || loadingC}
                style={{ padding: "9px 20px", border: "none", borderRadius: 9, background: selectedId && !enrolling ? NAVY : "#C8CAD0", color: "#fff", fontSize: 13.5, fontWeight: 600, cursor: selectedId && !enrolling ? "pointer" : "default", display: "flex", alignItems: "center", gap: 7 }}>
                {enrolling && <Loader2 size={13} style={{ animation: "spin 0.8s linear infinite" }} />}
                {enrolling ? "Enrolling..." : "Assign"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Assign Team Course Modal ─────────────────────────────────────────────────
function AssignTeamCourseModal({ user, manager, onClose, onSuccess }) {
  const [courses, setCourses] = useState([]);
  const [loadingC, setLoadingC] = useState(true);
  const [selectedId, setSelected] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch(`${API}/users/courses`, { headers: authHeaders(user) })
      .then(r => r.json())
      .then(data => { setCourses(Array.isArray(data) ? data : []); setLoadingC(false); })
      .catch(() => { setErr("Could not load courses."); setLoadingC(false); });
  }, [user]);

  async function handleEnroll() {
    if (!selectedId) return;
    setEnrolling(true); setErr("");
    try {
      const res = await fetch(`${API}/users/manager/${manager.id}/assign-course-team`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders(user) },
        body: JSON.stringify({ courseId: Number(selectedId) }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.message || `Error ${res.status}`);
      setResults(body.results || []); setDone(true);
    } catch (e) {
      setErr(e.message || "Team enrollment failed.");
    } finally { setEnrolling(false); }
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 14, padding: "28px", width: 440, boxShadow: "0 20px 60px rgba(0,0,0,0.18)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: NAVY }}>Assign to Whole Team</div>
            <div style={{ fontSize: 13, color: MUTED, marginTop: 3 }}>{manager.name}'s reportees — current + future</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 2 }}><X size={18} /></button>
        </div>
        {done ? (
          <div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, paddingBottom: 18 }}>
              <CheckCircle size={36} color={GREEN} strokeWidth={1.8} />
              <div style={{ fontSize: 14, fontWeight: 600, color: NAVY }}>Team course assigned</div>
            </div>
            <div style={{ maxHeight: 180, overflowY: "auto", border: `1px solid ${BORDER}`, borderRadius: 9 }}>
              {results.map((r, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 14px", fontSize: 13, borderBottom: i < results.length - 1 ? `1px solid ${BORDER}` : "none" }}>
                  <span style={{ color: NAVY }}>{r.email}</span>
                  <span style={{ color: r.status === "enrolled" ? "#16A34A" : MUTED, fontWeight: 600 }}>{r.status}</span>
                </div>
              ))}
            </div>
            <button onClick={() => { onSuccess(); onClose(); }} style={{ width: "100%", marginTop: 16, padding: "10px 0", border: "none", borderRadius: 9, background: NAVY, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Done</button>
          </div>
        ) : (
          <>
            {loadingC ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: MUTED, fontSize: 13, padding: "14px 0" }}>
                <Loader2 size={15} style={{ animation: "spin 0.8s linear infinite" }} /> Loading courses...
              </div>
            ) : (
              <select value={selectedId} onChange={e => setSelected(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", border: `1.5px solid ${BORDER}`, borderRadius: 9, fontSize: 13.5, color: NAVY, marginBottom: 14 }}>
                <option value="">— choose a course —</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.fullname}</option>)}
              </select>
            )}
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 16, background: "#FAFAF9", padding: "10px 12px", borderRadius: 8, lineHeight: 1.5 }}>
              Enrolls all current agents under {manager.name} immediately, and syncs their Moodle cohort for future auto-enrolment.
            </div>
            {err && <div style={{ fontSize: 12.5, color: "#991B1B", background: "#FEE2E2", padding: "9px 12px", borderRadius: 8, marginBottom: 14 }}>{err}</div>}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={onClose} style={{ padding: "9px 18px", border: `1.5px solid ${BORDER}`, borderRadius: 9, background: "#fff", fontSize: 13.5, color: NAVY, cursor: "pointer" }}>Cancel</button>
              <button onClick={handleEnroll} disabled={!selectedId || enrolling}
                style={{ padding: "9px 20px", border: "none", borderRadius: 9, background: selectedId ? NAVY : "#C8CAD0", color: "#fff", fontSize: 13.5, fontWeight: 600, cursor: selectedId ? "pointer" : "default", display: "flex", alignItems: "center", gap: 7 }}>
                {enrolling && <Loader2 size={13} style={{ animation: "spin 0.8s linear infinite" }} />}
                {enrolling ? "Assigning..." : "Assign to Team"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Reassign Manager Modal ────────────────────────────────────────────────
// Admin-only. Moves an agent under a different manager — the backend then
// auto-applies that manager's previously-assigned courses to the agent
// (PATCH /users/:id/manager), so this single action both re-parents the
// agent AND brings their course list in line with their new team.
function ReassignManagerModal({ user, agent, managers, onClose, onSuccess }) {
  const [selectedId, setSelected] = useState(agent.manager_id ? String(agent.manager_id) : "");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [applied, setApplied] = useState([]);
  const [err, setErr] = useState("");

  const otherManagers = managers.filter(m => m.id !== agent.id);

  async function handleSave() {
    if (!selectedId) return;
    setSaving(true); setErr("");
    try {
      const res = await fetch(`${API}/users/${agent.id}/manager`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders(user) },
        body: JSON.stringify({ managerId: Number(selectedId) }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.message || `Error ${res.status}`);
      setApplied(body.coursesApplied || []);
      setDone(true);
      setTimeout(() => { onSuccess(); onClose(); }, 1600);
    } catch (e) {
      setErr(e.message || "Reassignment failed.");
    } finally { setSaving(false); }
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 14, padding: "28px", width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.18)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: NAVY }}>Reassign Manager</div>
            <div style={{ fontSize: 13, color: MUTED, marginTop: 3 }}>for {agent.name}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 2, marginTop: 2 }}><X size={18} /></button>
        </div>
        {done ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "16px 0" }}>
            <CheckCircle size={40} color={GREEN} strokeWidth={1.8} />
            <div style={{ fontSize: 15, fontWeight: 600, color: NAVY }}>Manager reassigned!</div>
            <div style={{ fontSize: 13, color: MUTED, textAlign: "center" }}>
              {applied.length > 0
                ? `${applied.filter(c => c.status === "enrolled").length} of ${applied.length} team course(s) auto-applied.`
                : "No standing courses to auto-apply for this team yet."}
            </div>
          </div>
        ) : (
          <>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: MUTED, display: "block", marginBottom: 6, letterSpacing: "0.05em" }}>NEW MANAGER</label>
            <select value={selectedId} onChange={e => setSelected(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", border: `1.5px solid ${BORDER}`, borderRadius: 9, fontSize: 13.5, color: NAVY, background: "#fff", outline: "none", marginBottom: 14 }}>
              <option value="">— choose a manager —</option>
              {otherManagers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 16, background: "#FAFAF9", padding: "10px 12px", borderRadius: 8, lineHeight: 1.5 }}>
              Moves {agent.name} under the new manager and automatically enrolls them in every course already assigned to that manager's team.
            </div>
            {err && <div style={{ fontSize: 12.5, color: "#991B1B", background: "#FEE2E2", padding: "9px 12px", borderRadius: 8, marginBottom: 14 }}>{err}</div>}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={onClose} style={{ padding: "9px 18px", border: `1.5px solid ${BORDER}`, borderRadius: 9, background: "#fff", fontSize: 13.5, color: NAVY, cursor: "pointer", fontWeight: 500 }}>Cancel</button>
              <button onClick={handleSave} disabled={!selectedId || saving}
                style={{ padding: "9px 20px", border: "none", borderRadius: 9, background: selectedId && !saving ? NAVY : "#C8CAD0", color: "#fff", fontSize: 13.5, fontWeight: 600, cursor: selectedId && !saving ? "pointer" : "default", display: "flex", alignItems: "center", gap: 7 }}>
                {saving && <Loader2 size={13} style={{ animation: "spin 0.8s linear infinite" }} />}
                {saving ? "Saving..." : "Reassign"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Create User Modal ────────────────────────────────────────────────────────
function CreateUserModal({ currentUser, managers, onClose, onSuccess }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "agent", managerId: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [warning, setWarning] = useState(null);

  const isAdmin = currentUser.role === "admin";
  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleSubmit() {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setErr("Name, email and password are required."); return;
    }
    setLoading(true); setErr("");
    try {
      const body = {
        name: form.name.trim(), email: form.email.trim(), password: form.password,
        ...(isAdmin && { role: form.role }),
        ...(isAdmin && form.role === "agent" && form.managerId && { managerId: Number(form.managerId) }),
      };
      const res = await fetch(`${API}/users/create-agent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders(currentUser) },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || `Error ${res.status}`);
      setWarning(data?.moodleWarning || null);
      setDone(true);
      setTimeout(() => { onSuccess(); onClose(); }, 1800);
    } catch (e) {
      setErr(e.message || "Could not create user.");
    } finally { setLoading(false); }
  }

  const inp = { width: "100%", padding: "10px 12px", border: `1.5px solid ${BORDER}`, borderRadius: 9, fontSize: 13.5, color: NAVY, background: "#fff", outline: "none", boxSizing: "border-box", fontFamily: "inherit" };
  const lbl = { fontSize: 11.5, fontWeight: 700, color: MUTED, display: "block", marginBottom: 6, letterSpacing: "0.04em" };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 14, padding: "28px", width: 440, boxShadow: "0 20px 60px rgba(0,0,0,0.18)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: NAVY }}>Create User</div>
            <div style={{ fontSize: 13, color: MUTED, marginTop: 3 }}>New CRM + Moodle account</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 2 }}><X size={18} /></button>
        </div>
        {done ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "16px 0" }}>
            <CheckCircle size={40} color={warning ? "#D97706" : GREEN} strokeWidth={1.8} />
            <div style={{ fontSize: 15, fontWeight: 600, color: NAVY }}>{warning ? "CRM account created" : "User created!"}</div>
            {warning ? (
              <div style={{ fontSize: 12.5, color: "#991B1B", background: "#FEE2E2", padding: "9px 12px", borderRadius: 8, textAlign: "center" }}>{warning}</div>
            ) : (
              <div style={{ fontSize: 13, color: MUTED }}>CRM + Moodle account ready.</div>
            )}
          </div>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div><label style={lbl}>FULL NAME</label><input style={inp} placeholder="e.g. Priya Sharma" value={form.name} onChange={e => set("name", e.target.value)} /></div>
              <div><label style={lbl}>EMAIL</label><input style={inp} type="email" placeholder="priya@company.com" value={form.email} onChange={e => set("email", e.target.value)} /></div>
              <div>
                <label style={lbl}>PASSWORD</label>
                <div style={{ position: "relative" }}>
                  <input style={{ ...inp, paddingRight: 42 }} type={showPw ? "text" : "password"} placeholder="Min 6 characters" value={form.password} onChange={e => set("password", e.target.value)} />
                  <button onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: MUTED }}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              {isAdmin && (
                <div>
                  <label style={lbl}>ROLE</label>
                  <div style={{ display: "flex", gap: 10 }}>
                    {["agent", "manager"].map(r => (
                      <button key={r} onClick={() => { set("role", r); if (r === "manager") set("managerId", ""); }}
                        style={{ flex: 1, padding: "10px 0", border: `1.5px solid ${form.role === r ? NAVY : BORDER}`, borderRadius: 9, background: form.role === r ? NAVY : "#fff", color: form.role === r ? "#fff" : MUTED, fontSize: 13.5, fontWeight: 600, cursor: "pointer", textTransform: "capitalize" }}>
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {isAdmin && form.role === "agent" && (
                <div>
                  <label style={lbl}>ASSIGN TO MANAGER <span style={{ fontWeight: 400, color: "#C0C2C9" }}>(optional)</span></label>
                  <select value={form.managerId} onChange={e => set("managerId", e.target.value)} style={{ ...inp }}>
                    <option value="">— no manager yet —</option>
                    {managers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
              )}
            </div>
            {err && <div style={{ fontSize: 12.5, color: "#991B1B", background: "#FEE2E2", padding: "9px 12px", borderRadius: 8, marginTop: 14 }}>{err}</div>}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 22 }}>
              <button onClick={onClose} style={{ padding: "10px 20px", border: `1.5px solid ${BORDER}`, borderRadius: 9, background: "#fff", fontSize: 13.5, color: NAVY, cursor: "pointer", fontWeight: 500 }}>Cancel</button>
              <button onClick={handleSubmit} disabled={loading}
                style={{ padding: "10px 22px", border: "none", borderRadius: 9, background: loading ? "#C8CAD0" : NAVY, color: "#fff", fontSize: 13.5, fontWeight: 600, cursor: loading ? "default" : "pointer", display: "flex", alignItems: "center", gap: 7 }}>
                {loading && <Loader2 size={13} style={{ animation: "spin 0.8s linear infinite" }} />}
                {loading ? "Creating..." : "Create User"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Agent Row — exactly matches screenshot table row ─────────────────────────
// Hierarchy: visible to admin (inside ManagerGroupCard) and to manager (flat list)
function AgentRow({ index, agent, expanded, onToggle, isSelf, currentUser, onEnrolled, managers = [] }) {
  const [showAssign, setShowAssign] = useState(false);
  const [showReassign, setShowReassign] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  // Reassign Manager is admin-only, and only makes sense for agents
  // (not for manager rows, which don't have a manager_id of their own).
  const canReassign = currentUser.role === "admin" && agent.role === "agent";

  return (
    <>
      <tr style={{ borderBottom: `1px solid #F2F2F0`, background: "#fff" }}
        onMouseEnter={e => e.currentTarget.style.background = "#FAFAF9"}
        onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
        {/* # */}
        <td style={{ padding: "14px 14px 14px 20px", color: MUTED, fontSize: 13, width: 36 }}>{index + 1}</td>
        {/* Agent name + avatar */}
        <td style={{ padding: "14px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar initials={agent.initials} size={32} />
            <div>
              <span style={{ fontSize: 14, fontWeight: 600, color: NAVY }}>{agent.name}</span>
              {isSelf && <span style={{ marginLeft: 7, fontSize: 10.5, fontWeight: 600, color: "#475067", background: "#EEF0F8", padding: "2px 7px", borderRadius: 5 }}>You</span>}
            </div>
          </div>
        </td>
        {/* Role */}
        <td style={{ padding: "14px 12px", fontSize: 13.5, color: MUTED, textTransform: "capitalize", minWidth: 80 }}>
          {agent.role || "Agent"}
        </td>
        {/* Status pill */}
        <td style={{ padding: "14px 12px", minWidth: 120 }}>
          <StatusPill value={agent.overallCompletion} />
        </td>
        {/* Progress bar */}
        <td style={{ padding: "14px 12px", minWidth: 160 }}>
          <ProgressBar value={agent.overallCompletion} width={100} />
        </td>
        {/* Actions — "Assign ↓" split button */}
        <td style={{ padding: "14px 20px 14px 12px", textAlign: "right" }}>
          <div style={{ display: "inline-flex", position: "relative" }}>
            <button
              onClick={() => setShowAssign(true)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                padding: "7px 12px", fontSize: 13, fontWeight: 500, color: NAVY,
                background: "#fff", border: `1.5px solid ${BORDER}`,
                borderRight: "none", borderRadius: "8px 0 0 8px", cursor: "pointer",
              }}
            >
              <BookPlus size={13} strokeWidth={2} /> Assign
            </button>
            <button
              onClick={e => { e.stopPropagation(); setDropOpen(v => !v); }}
              style={{
                display: "inline-flex", alignItems: "center", padding: "7px 8px",
                background: "#fff", border: `1.5px solid ${BORDER}`,
                borderRadius: "0 8px 8px 0", cursor: "pointer", color: MUTED,
              }}
            >
              <ChevronDown size={14} />
            </button>
            {/* Dropdown — expand courses */}
            {dropOpen && (
              <div style={{ position: "absolute", right: 0, top: "calc(100% + 4px)", background: "#fff", border: `1.5px solid ${BORDER}`, borderRadius: 9, boxShadow: "0 8px 24px rgba(0,0,0,0.10)", zIndex: 100, minWidth: 170, overflow: "hidden" }}>
                <button onClick={() => { setShowAssign(true); setDropOpen(false); }}
                  style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "10px 14px", border: "none", background: "none", fontSize: 13.5, color: NAVY, cursor: "pointer", textAlign: "left", fontWeight: 500 }}
                  onMouseEnter={e => e.currentTarget.style.background = "#F5F5F3"}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}>
                  <BookPlus size={14} /> Assign Course
                </button>
                {canReassign && (
                  <button onClick={() => { setShowReassign(true); setDropOpen(false); }}
                    style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "10px 14px", border: "none", background: "none", fontSize: 13.5, color: NAVY, cursor: "pointer", textAlign: "left", fontWeight: 500 }}
                    onMouseEnter={e => e.currentTarget.style.background = "#F5F5F3"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}>
                    <UserCog size={14} /> Reassign Manager
                  </button>
                )}
                <button onClick={() => { onToggle(); setDropOpen(false); }}
                  style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "10px 14px", border: "none", background: "none", fontSize: 13.5, color: NAVY, cursor: "pointer", textAlign: "left", fontWeight: 500 }}
                  onMouseEnter={e => e.currentTarget.style.background = "#F5F5F3"}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}>
                  {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {expanded ? "Hide Courses" : "View Courses"}
                </button>
              </div>
            )}
          </div>
        </td>
      </tr>

      {/* Expanded course rows */}
      {expanded && (
        <tr style={{ borderBottom: "1px solid #F2F2F0" }}>
          <td colSpan={6} style={{ padding: "0 20px 16px 64px", background: "#FAFAF9" }}>
            <div style={{ paddingTop: 10 }}>
              {!agent.courses || agent.courses.length === 0 ? (
                <div style={{ color: MUTED, fontSize: 13, padding: "8px 0" }}>{agent.message || "No courses enrolled yet."}</div>
              ) : (
                agent.courses.map(c => <CourseRow key={c.id} course={c} />)
              )}
            </div>
          </td>
        </tr>
      )}

      {showAssign && (
        <AssignCourseModal user={currentUser} member={agent} onClose={() => setShowAssign(false)} onSuccess={onEnrolled} />
      )}
      {showReassign && (
        <ReassignManagerModal user={currentUser} agent={agent} managers={managers} onClose={() => setShowReassign(false)} onSuccess={onEnrolled} />
      )}
    </>
  );
}

// ─── Manager Group Card ───────────────────────────────────────────────────────
// Hierarchy:
//   ADMIN sees this card with "Assign to Team" + "Assign to Manager" buttons
//   Each card groups the manager + their agents
//   Manager cannot see this card (they get a flat list instead)
function ManagerGroupCard({ manager, agents, currentUser, expandedAgentId, onToggleAgent, onEnrolled, managers }) {
  const [managerExpanded, setManagerExpanded] = useState(false);
  const [showAssignSelf, setShowAssignSelf]   = useState(false);
  const [showTeamAssign, setShowTeamAssign]   = useState(false);

return (
    <div style={{ border: `1.5px solid ${BORDER}`, borderRadius: 12, marginBottom: 16, background: "#fff", position: "relative" }}>
      {/* ── Manager header bar ── */}
      <div style={{ background: "#FAFAF9", borderBottom: managerExpanded ? `1px solid ${BORDER}` : "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px" }}>
          {/* Avatar */}
          <Avatar initials={manager.initials} size={36} dark />

          {/* Name + reportee count */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: NAVY }}>{manager.name}</span>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "#475067", background: "#E8EAF0", padding: "2px 8px", borderRadius: 5, textTransform: "uppercase", letterSpacing: "0.04em" }}>Manager</span>
              {manager.id === currentUser.id && (
                <span style={{ fontSize: 10.5, fontWeight: 600, color: "#475067", background: "#E8EAF0", padding: "2px 7px", borderRadius: 5 }}>You</span>
              )}
            </div>
            <div style={{ fontSize: 12.5, color: MUTED, marginTop: 3 }}>{agents.length} reportee{agents.length !== 1 ? "s" : ""}</div>
          </div>

          {/* Progress + status (right side) */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
            <ProgressBar value={manager.overallCompletion} width={90} />
            <ManagerStatusPill value={manager.overallCompletion} />

            {/* Assign to Team button — visible to ADMIN only (inside this card) */}
            <button
              onClick={() => setShowTeamAssign(true)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 13px", border: `1.5px solid ${BORDER}`, borderRadius: 8, background: "#fff", fontSize: 13, color: NAVY, cursor: "pointer", fontWeight: 500, whiteSpace: "nowrap" }}
            >
              <BookPlus size={13} strokeWidth={2} /> Assign to Team
            </button>

            {/* Assign to Manager (self) button */}
            <button
              onClick={() => setShowAssignSelf(true)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 13px", border: `1.5px solid ${BORDER}`, borderRadius: 8, background: "#fff", fontSize: 13, color: NAVY, cursor: "pointer", fontWeight: 500, whiteSpace: "nowrap" }}
            >
              <BookPlus size={13} strokeWidth={2} /> Assign to Manager
            </button>

            {/* Expand/collapse manager's own courses */}
            <button
              onClick={() => setManagerExpanded(v => !v)}
              style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4, display: "flex" }}
            >
              {managerExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            </button>
          </div>
        </div>

        {/* Manager's own courses (expanded) */}
        {managerExpanded && (
          <div style={{ padding: "0 20px 18px 72px", borderTop: `1px solid ${BORDER}` }}>
            <div style={{ paddingTop: 12 }}>
              {!manager.courses || manager.courses.length === 0 ? (
                <div style={{ color: MUTED, fontSize: 13, padding: "4px 0" }}>{manager.message || "No courses enrolled yet."}</div>
              ) : (
                manager.courses.map(c => <CourseRow key={c.id} course={c} />)
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Agent table header ── */}
      {agents.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
              <th style={{ padding: "10px 14px 10px 20px", width: 36 }}></th>
              <th style={{ padding: "10px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "left", letterSpacing: "0.04em" }}>AGENT</th>
              <th style={{ padding: "10px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "left", letterSpacing: "0.04em" }}>ROLE</th>
              <th style={{ padding: "10px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "left", letterSpacing: "0.04em" }}>STATUS</th>
              <th style={{ padding: "10px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "left", letterSpacing: "0.04em" }}>PROGRESS</th>
              <th style={{ padding: "10px 20px 10px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "right", letterSpacing: "0.04em" }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((agent, i) => (
              <AgentRow
                key={agent.id}
                index={i}
                agent={agent}
                isSelf={agent.id === currentUser.id}
                expanded={expandedAgentId === agent.id}
                onToggle={() => onToggleAgent(agent.id)}
                currentUser={currentUser}
                onEnrolled={onEnrolled}
                managers={managers}
              />
            ))}
          </tbody>
        </table>
      )}
      {agents.length === 0 && (
        <div style={{ padding: "20px", color: MUTED, fontSize: 13.5 }}>No agents under this manager yet.</div>
      )}

      {showAssignSelf && (
        <AssignCourseModal user={currentUser} member={manager} onClose={() => setShowAssignSelf(false)} onSuccess={onEnrolled} />
      )}
      {showTeamAssign && (
        <AssignTeamCourseModal manager={manager} user={currentUser} onClose={() => setShowTeamAssign(false)} onSuccess={onEnrolled} />
      )}
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function AdminDashboard({ user, onLogout }) {
  const [team, setTeam]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [search, setSearch]       = useState("");
  const [expandedAgentId, setExpandedAgent] = useState(null);
  const [activeView, setActive]   = useState("overview");
  const [showCreate, setShowCreate] = useState(false);
  const [showOwnTeamAssign, setShowOwnTeamAssign] = useState(false);

  const loadTeam = useCallback(() => {
    setLoading(true); setError("");
    fetchTeamProgress(user)
      .then(data => { setTeam(data); setLoading(false); })
      .catch(e => { setError(e.message || "Could not load team progress."); setLoading(false); });
  }, [user]);

  useEffect(() => { loadTeam(); }, [loadTeam]);

const managers = (team || []).filter(m => m.role === "manager");

  // ── Derived data for rendering ──
  const q = (search || "").toLowerCase();

  // Manager ke flat-list view ke liye (sirf manager role login hone par use hota hai)
  const filteredTeam = (team || []).filter(m => m.name.toLowerCase().includes(q));

  // Admin view ke liye — HIERARCHY-AWARE search:
  // agar agent match kare, uska manager bhi automatically saath aana chahiye
  const matchedAgents   = (team || []).filter(m => m.role !== "manager" && m.name.toLowerCase().includes(q));
  const matchedManagers = (team || []).filter(m => m.role === "manager" && m.name.toLowerCase().includes(q));

  const managerIdsToShow = new Set([
    ...matchedManagers.map(m => m.id),
    ...matchedAgents.filter(a => a.manager_id).map(a => a.manager_id),
  ]);

  const managerRows = (team || []).filter(m => m.role === "manager" && managerIdsToShow.has(m.id));

  const agentMap = {};
  managerRows.forEach(mgr => {
    const managerMatchedDirectly = matchedManagers.some(m => m.id === mgr.id);
    const allAgentsUnderMgr = (team || []).filter(a => a.role !== "manager" && a.manager_id === mgr.id);
    // Agar manager khud search se match hua → uski PURI team dikhao
    // Agar manager match nahi hua (sirf uska agent match hua) → SIRF matching agents dikhao
    agentMap[mgr.id] = managerMatchedDirectly
      ? allAgentsUnderMgr
      : allAgentsUnderMgr.filter(a => a.name.toLowerCase().includes(q));
  });

  const orphanAgents = matchedAgents.filter(a => !a.manager_id);
  const totalManagers = managerRows.length;
  const avgCompletion = team && team.length ? Math.round(team.reduce((s, m) => s + m.overallCompletion, 0) / team.length) : 0;
  const fullyCompliant = team ? team.filter(m => m.overallCompletion === 100).length : 0;

  function renderContent() {
    if (loading) return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: "60px 0", color: MUTED, fontSize: 14 }}>
        <Loader2 size={18} style={{ animation: "spin 0.8s linear infinite" }} /> Fetching team progress from Moodle...
      </div>
    );
    if (error) return (
      <div style={{ padding: "20px", border: `1.5px solid #FCA5A5`, borderRadius: 10, color: "#991B1B", fontSize: 14, background: "#FEF2F2" }}>{error}</div>
    );

    // ── MANAGER VIEW: flat list of their own agents ──
    // Hierarchy: managers only see their own reportees, no manager cards
    if (user.role === "manager") {
      return (
    <div style={{ border: `1.5px solid ${BORDER}`, borderRadius: 12, marginBottom: 16, background: "#fff", position: "relative" }}>         
     <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${BORDER}`, background: "#FAFAF9" }}>
                <th style={{ padding: "11px 14px 11px 20px", width: 36 }}></th>
                <th style={{ padding: "11px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "left", letterSpacing: "0.04em" }}>AGENT</th>
                <th style={{ padding: "11px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "left", letterSpacing: "0.04em" }}>ROLE</th>
                <th style={{ padding: "11px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "left", letterSpacing: "0.04em" }}>STATUS</th>
                <th style={{ padding: "11px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "left", letterSpacing: "0.04em" }}>PROGRESS</th>
                <th style={{ padding: "11px 20px 11px 12px", fontSize: 11.5, fontWeight: 700, color: MUTED, textAlign: "right", letterSpacing: "0.04em" }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeam.map((m, i) => (
                <AgentRow key={m.id} index={i} agent={m} isSelf={m.id === user.id}
                  expanded={expandedAgentId === m.id} onToggle={() => setExpandedAgent(expandedAgentId === m.id ? null : m.id)}
                  currentUser={user} onEnrolled={loadTeam} managers={managers} />
              ))}
              {filteredTeam.length === 0 && (
                <tr><td colSpan={6} style={{ padding: "32px", textAlign: "center", color: MUTED, fontSize: 14 }}>No reportees match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      );
    }

    // ── ADMIN VIEW: manager group cards ──
    // Hierarchy: admin sees ALL managers and their agents, grouped
    if (managerRows.length === 0 && orphanAgents.length === 0) {
      return <div style={{ padding: "40px", textAlign: "center", color: MUTED, fontSize: 14, border: `1.5px solid ${BORDER}`, borderRadius: 12 }}>No reportees match your search.</div>;
    }

    return (
      <>
        {managerRows.map(mgr => (
          <ManagerGroupCard
            key={mgr.id} manager={mgr} agents={agentMap[mgr.id] || []}
            currentUser={user} expandedAgentId={expandedAgentId}
            onToggleAgent={id => setExpandedAgent(expandedAgentId === id ? null : id)}
            onEnrolled={loadTeam}
            managers={managers}
          />
        ))}
        {orphanAgents.length > 0 && (
          <div style={{ border: `1.5px solid ${BORDER}`, borderRadius: 12, overflow: "hidden", marginBottom: 16 }}>
            <div style={{ padding: "14px 20px", background: "#FAFAF9", borderBottom: `1px solid ${BORDER}`, fontSize: 13.5, fontWeight: 600, color: MUTED }}>
              Unassigned agents
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>
                {orphanAgents.map((a, i) => (
                  <AgentRow key={a.id} index={i} agent={a} isSelf={a.id === user.id}
                    expanded={expandedAgentId === a.id} onToggle={() => setExpandedAgent(expandedAgentId === a.id ? null : a.id)}
                    currentUser={user} onEnrolled={loadTeam} managers={managers} />
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* "Showing X of Y managers" footer — matches screenshot */}
        <div style={{ textAlign: "center", fontSize: 13, color: MUTED, marginTop: 8, padding: "6px 0" }}>
          Showing {managerRows.length} of {managers.length} manager{managers.length !== 1 ? "s" : ""}
        </div>
      </>
    );
  }

  const pageTitle   = activeView === "team" ? "Team" : activeView === "settings" ? "Settings" : activeView === "reports" ? "Reports" : activeView === "courses" ? "Courses" : "Overview";
  const pageSubtitle = activeView === "overview" ? "Monitor team progress and compliance" : "";

return (

    <div style={{ display: "flex", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", background: BGPAGE, height: "100vh", overflow: "hidden" }}>
      <Sidebar user={user} onLogout={onLogout} activeView={activeView} onNavigate={setActive} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* ── Top header bar ── */}
        <div style={{ background: "#fff", borderBottom: `1px solid ${BORDER}`, padding: "18px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: NAVY, letterSpacing: "-0.4px" }}>{pageTitle}</h1>
            {pageSubtitle && <p style={{ margin: "3px 0 0", fontSize: 13.5, color: MUTED }}>{pageSubtitle}</p>}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "0 1 500px" }}>
            {/* Search */}
            <div style={{ flex: 1, position: "relative" }}>
              <Search size={15} color={MUTED} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search managers or agents..."
                style={{ width: "100%", padding: "9px 14px 9px 36px", border: `1.5px solid ${BORDER}`, borderRadius: 9, fontSize: 13.5, outline: "none", fontFamily: "inherit", background: "#FAFAF9", color: NAVY, boxSizing: "border-box" }}
              />
            </div>

            {/* Filter button */}
            <button style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 16px", border: `1.5px solid ${BORDER}`, borderRadius: 9, background: "#fff", fontSize: 13.5, color: NAVY, cursor: "pointer", fontWeight: 500, whiteSpace: "nowrap" }}>
              <Filter size={14} /> Filter
            </button>

            {/* Manager: Assign to Team */}
            {user.role === "manager" && activeView !== "settings" && (
              <button onClick={() => setShowOwnTeamAssign(true)}
                style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 16px", border: `1.5px solid ${NAVY}`, borderRadius: 9, background: "#fff", fontSize: 13.5, color: NAVY, cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}>
                <BookPlus size={15} /> Assign to Team
              </button>
            )}

            {/* Create User — admin and manager */}
            {activeView !== "settings" && (
              <button onClick={() => setShowCreate(true)}
                style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 18px", border: "none", borderRadius: 9, background: NAVY, color: "#fff", fontSize: 13.5, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
                <UserPlus size={15} /> + Create User
              </button>
            )}
          </div>
        </div>

        {/* ── Page content ── */}
        <div style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>
          {activeView === "settings" ? (
            <div style={{ border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "40px", color: MUTED, fontSize: 14, textAlign: "center", background: "#fff" }}>Settings — coming soon.</div>
          ) : activeView === "reports" ? (
            <div style={{ border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "40px", color: MUTED, fontSize: 14, textAlign: "center", background: "#fff" }}>Reports — coming soon.</div>
          ) : activeView === "courses" ? (
            <div style={{ border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "40px", color: MUTED, fontSize: 14, textAlign: "center", background: "#fff" }}>Courses — coming soon.</div>
          ) : (
            <>
              {/* Stats cards — overview only */}
              {activeView === "overview" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
                  {[
                    { label: "Active reportees", value: team ? team.length : "—" },
                    { label: "Avg. completion",   value: team ? `${avgCompletion}%` : "—" },
                    { label: "Fully compliant",   value: team ? fullyCompliant : "—" },
                  ].map(s => (
                    <div key={s.label} style={{ background: "#fff", border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "20px 22px" }}>
                      <div style={{ fontSize: 12, color: MUTED, fontWeight: 600, letterSpacing: "0.02em" }}>{s.label}</div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: NAVY, marginTop: 8, letterSpacing: "-0.5px" }}>{s.value}</div>
                    </div>
                  ))}
                </div>
              )}

              {renderContent()}
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      {showCreate && (
        <CreateUserModal currentUser={user} managers={managers} onClose={() => setShowCreate(false)} onSuccess={loadTeam} />
      )}
      {showOwnTeamAssign && (
        <AssignTeamCourseModal user={user} manager={user} onClose={() => setShowOwnTeamAssign(false)} onSuccess={loadTeam} />
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        button:focus-visible { outline: 2px solid ${NAVY}; outline-offset: 2px; }
      `}</style>
    </div>
  );
}
