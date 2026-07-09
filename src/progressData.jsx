import React, { useState } from "react";
import { GraduationCap, ArrowUpRight, Loader2, CheckCircle2, Circle, Clock } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

function authHeaders(user) {
  return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
}

async function getJson(path, user) {
  const res = await fetch(`${API_BASE}${path}`, { 
    headers: authHeaders(user) 
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.message || `Request failed (${res.status})`);
  }
  return res.json();
}

async function postJson(path, user, bodyData) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(user)
    },
    body: JSON.stringify(bodyData)
  });
  
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.message || `Request failed (${res.status})`);
  }
  
  return res.json();
}

// ============================================
// EXPORTED API FUNCTIONS
// ============================================

// FETCH TEAM PROGRESS - GET /dashboard/manager-progress
export async function fetchTeamProgress(user) {
  try {
    const data = await getJson(`/dashboard/manager-progress`, user);
    
    if (!data || !Array.isArray(data) || data.length === 0) {
      return [];
    }

    const learnerMap = new Map();
    
    data.forEach(item => {
      if (!learnerMap.has(item.learnerId)) {
        learnerMap.set(item.learnerId, {
          id: item.learnerId,
          name: item.learnerName,
          courses: []
        });
      }
      learnerMap.get(item.learnerId).courses.push({
        id: item.courseId,
        name: item.courseName,
        progress: item.progress || 0,
        status: item.progress === 100 ? "completed" : item.progress === 0 ? "not_started" : "in_progress"
      });
    });

    const learners = Array.from(learnerMap.values()).map(learner => {
      const courses = learner.courses;
      const totalProgress = courses.reduce((sum, c) => sum + c.progress, 0);
      const overallCompletion = courses.length ? Math.round(totalProgress / courses.length) : 0;
      const coursesCompleted = courses.filter(c => c.progress === 100).length;
      const coursesInProgress = courses.filter(c => c.progress > 0 && c.progress < 100).length;

      return {
        ...learner,
        overallCompletion,
        coursesCompleted,
        coursesInProgress,
        coursesTotal: courses.length,
        role: "agent",
        manager_id: user.id,
        initials: (learner.name || "?")
          .split(" ")
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
      };
    });

    return learners;
  } catch (error) {
    console.error("Error fetching team progress:", error);
    throw error;
  }
}

// FETCH MY PROGRESS - GET /dashboard/learner?username=xxx
export async function fetchMyProgress(user) {
  try {
    const username = user.moodleUsername || user.email;
    const data = await getJson(`/dashboard/learner?username=${username}`, user);
    
    if (!data || !data.courses) {
      return {
        overallCompletion: 0,
        coursesCompleted: 0,
        coursesInProgress: 0,
        coursesTotal: 0,
        courses: [],
        message: "No courses found"
      };
    }

    const courses = (data.courses || []).map(c => ({
      id: c.courseId,
      name: c.courseName,
      progress: c.progress || 0,
      status: c.progress === 100 ? "completed" : c.progress === 0 ? "not_started" : "in_progress",
      category: "Course",
      grade: c.progress === 100 ? "100%" : `${c.progress || 0}%`,
      activities: Array.from({ length: c.totalActivities || 0 }, (_, i) => ({
        name: `Activity ${i + 1}`,
        done: i < (c.completedActivities || 0)
      }))
    }));

    const overallCompletion = data.totalCourses > 0 
      ? Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / courses.length) 
      : 0;

    return {
      overallCompletion,
      coursesCompleted: courses.filter(c => c.status === "completed").length,
      coursesInProgress: courses.filter(c => c.status === "in_progress").length,
      coursesTotal: courses.length,
      courses,
      message: data.message || null,
    };
  } catch (error) {
    console.error("Error fetching my progress:", error);
    throw error;
  }
}

// GET AVAILABLE COURSES - GET /dashboard/manager/courses
export async function fetchAvailableCourses(user) {
  try {
    const data = await getJson(`/dashboard/manager/courses`, user);
    return data.map(c => ({
      id: c.id,
      fullname: c.fullname
    }));
  } catch (error) {
    console.error("Error fetching courses:", error);
    throw error;
  }
}

// ENROLL USER IN COURSE - POST /dashboard/manager/assign-course
export async function enrollUserInCourse(user, userId, courseId) {
  try {
    return await postJson(`/dashboard/manager/assign-course`, user, { userId, courseId });
  } catch (error) {
    console.error("Error enrolling user:", error);
    throw error;
  }
}

// ENROLL TEAM (Cohort) IN COURSE - POST /dashboard/manager/assign-cohort-course
export async function enrollTeamInCourse(user, managerId, courseId) {
  try {
    const cohorts = await getJson(`/dashboard/manager/cohorts`, user);
    
    if (!cohorts || cohorts.length === 0) {
      throw new Error("No cohorts found for this manager");
    }

    const results = [];
    for (const cohort of cohorts) {
      try {
        const data = await postJson(`/dashboard/manager/assign-cohort-course`, user, { 
          cohortId: cohort.id, 
          courseId: courseId 
        });
        results.push({ 
          cohortId: cohort.id, 
          cohortName: cohort.name,
          status: "enrolled", 
          ...data 
        });
      } catch (err) {
        results.push({ 
          cohortId: cohort.id, 
          cohortName: cohort.name,
          status: "failed",
          error: err.message 
        });
      }
    }
    
    return { results };
  } catch (error) {
    console.error("Error enrolling team:", error);
    throw error;
  }
}

// CREATE USER - POST /users
export async function createUser(user, userData) {
  try {
    return await postJson(`/users`, user, userData);
  } catch (error) {
    console.error("Error creating user:", error);
    throw error;
  }
}

// GET ALL USERS - GET /users
export async function fetchAllUsers(user) {
  try {
    return await getJson(`/users`, user);
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
}

// ============================================
// COMPONENTS
// ============================================

export function StatusBadge({ status }) {
  const map = {
    completed: { label: "Completed", color: "#15803D", bg: "#DCFCE7", Icon: CheckCircle2 },
    in_progress: { label: "In progress", color: "#D97706", bg: "#FEF3C7", Icon: Clock },
    not_started: { label: "Not started", color: "#6B7280", bg: "#F3F4F6", Icon: Circle },
  };
  const { label, color, bg, Icon } = map[status] || map.not_started;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color, background: bg, padding: "4px 12px", borderRadius: 20 }}>
      <Circle size={6} fill={color} stroke="none" />
      {label}
    </span>
  );
}

export function ManagerStatusPill({ value }) {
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

export function CourseRow({ course }) {
  const [open, setOpen] = useState(false);
  const barColor = course.status === "completed" ? "#22C55E" : course.status === "in_progress" ? "#F59E0B" : "#EF4444";

  return (
    <div style={{ borderBottom: "1px solid #F2F2F0" }}>
      <div
        onClick={() => setOpen(!open)}
        style={{ padding: "10px 4px", cursor: "pointer", display: "flex", alignItems: "center", gap: 16 }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 5 }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: "#13182B" }}>{course.name}</span>
            <span style={{ fontSize: 10.5, color: "#8A8F9D", background: "#F0F0EE", padding: "2px 7px", borderRadius: 5 }}>{course.category || "Course"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: "0 0 140px", height: 6, background: "#EBEBEA", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ width: `${course.progress || 0}%`, height: "100%", background: barColor, borderRadius: 4, transition: "width 0.3s ease" }} />
            </div>
            <span style={{ fontSize: 12, color: "#8A8F9D", fontWeight: 500 }}>{course.progress || 0}%</span>
          </div>
        </div>

        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <StatusBadge status={course.status} />
          {course.status === "completed" && course.grade && (
            <div style={{ fontSize: 11, color: "#8A8F9D", marginTop: 5 }}>
              Grade {course.grade}
            </div>
          )}
        </div>
      </div>

      {open && course.activities && course.activities.length > 0 && (
        <div style={{ padding: "2px 4px 14px 4px" }}>
          {course.activities.map((act, idx) => (
            <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", fontSize: 12.5 }}>
              {act.done ? (
                <CheckCircle2 size={14} color="#22C55E" strokeWidth={2.2} />
              ) : (
                <Circle size={14} color="#DDDDD8" strokeWidth={2.2} />
              )}
              <span style={{ color: act.done ? "#13182B" : "#8A8F9D" }}>{act.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LearningButton({ user, compact }) {
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  async function handleClick() {
    setState("requesting");
    setError("");

    try {
      const moodleUrl = import.meta.env.VITE_MOODLE_URL || "https://your-moodle.com";
      window.open(`${moodleUrl}/my/`, "_blank");
      setState("idle");
    } catch (err) {
      setError(err.message || "Could not open Moodle.");
      setState("error");
    }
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
          border: "1.5px solid #13182B",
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
        <div style={{ fontSize: 11.5, color: "#EF4444", marginTop: 6, lineHeight: 1.4 }}>
          {error}
        </div>
      )}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}