import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { StickyNote, Settings as SettingsIcon } from "lucide-react";

import SmartNotes from "./components/SmartNotes";
import Settings from "./components/Settings";
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Clock3,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Pencil,
  LogOut,
  Sparkles,
  Target,
  Flame,
  LockKeyhole,
  Mail,
  User,
  X,
  Eye,
  EyeOff,
  Bell
} from "lucide-react";

import Universe from "./components/universe.jsx";
import "./App.css";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API
});

const emptyForm = {
  subject: "",
  topic: "",
  studyDate: "",
  duration: "",
  reminderTime: ""
};

// Convert a date into YYYY-MM-DD for date inputs
function formatDateForInput(value) {
  if (!value) return "";

  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Get a local date in YYYY-MM-DD format
function getLocalDate(value) {
  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function App() {
  const [theme, setTheme] = useState(
  localStorage.getItem("studyflowTheme") || "light"
);

const changeTheme = (newTheme) => {
  setTheme(newTheme);
  localStorage.setItem("studyflowTheme", newTheme);
};
  const [token, setToken] = useState(
    localStorage.getItem("studyToken") || ""
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("studyUser") || "null");
    } catch {
      return null;
    }
  });

  const [sessions, setSessions] = useState([]);
  const [page, setPage] = useState("dashboard");
  const [authMode, setAuthMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );
  const notifiedReminders = useRef(new Set());

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const today = getLocalDate(new Date());

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("studyToken");
    localStorage.removeItem("studyUser");

    setToken("");
    setUser(null);
    setSessions([]);
    setPage("dashboard");
  };

  // FETCH STUDY SESSIONS
  const fetchSessions = async () => {
    if (!token) return;

    try {
      const response = await api.get("/sessions", authConfig);

      const data = response.data;

      // Supports either an array or { sessions: [...] }
      const sessionData = Array.isArray(data)
        ? data
        : data.sessions || [];

      setSessions(sessionData);
      setError("");
    } catch (err) {
      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        logout();
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to load study sessions."
        );
      }
    }
  };

  useEffect(() => {
    if (token) {
      fetchSessions();
    }
  }, [token]);

  // SEND BROWSER NOTIFICATIONS WHEN A STUDY REMINDER IS DUE
  useEffect(() => {
    if (!token || notificationPermission !== "granted" || typeof Notification === "undefined") {
      return;
    }

    const checkReminders = () => {
      const now = new Date();

      sessions.forEach((session) => {
        if (session.status === "Completed" || !session.reminderTime) return;

        const datePart = typeof session.studyDate === "string"
          ? session.studyDate.slice(0, 10)
          : getLocalDate(session.studyDate);

        if (datePart !== getLocalDate(now)) return;

        const [hours, minutes] = session.reminderTime.split(":").map(Number);
        const reminderDate = new Date();
        reminderDate.setHours(hours, minutes, 0, 0);

        const reminderId = `${session._id}-${datePart}-${session.reminderTime}`;

        if (now >= reminderDate && !notifiedReminders.current.has(reminderId)) {
          new Notification("StudyFlow reminder", {
            body: `${session.subject}: ${session.topic} is scheduled now.`,
            tag: reminderId
          });
          notifiedReminders.current.add(reminderId);
        }
      });
    };

    checkReminders();
    const intervalId = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(intervalId);
  }, [sessions, token, notificationPermission]);

  const enableNotifications = async () => {
    if (typeof Notification === "undefined") {
      setNotificationPermission("unsupported");
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
  };

  // LOGIN AND REGISTER
  const handleAuth = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const endpoint =
        authMode === "login"
          ? "/auth/login"
          : "/auth/register";

      const response = await api.post(endpoint, authForm);

      if (authMode === "register") {
        setSuccess("Account created! Please login.");

        setAuthMode("login");

        setAuthForm({
          name: "",
          email: authForm.email,
          password: ""
        });
      } else {
        const newToken =
          response.data.token || response.data.accessToken;

        const newUser = response.data.user;

        if (!newToken) {
          throw new Error("Login response did not contain a token.");
        }

        localStorage.setItem("studyToken", newToken);
        localStorage.setItem(
          "studyUser",
          JSON.stringify(newUser || null)
        );

        setToken(newToken);
        setUser(newUser || null);
        setPage("dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // OPEN ADD SESSION FORM
  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      studyDate: today
    });

    setShowForm(true);
    setError("");
  };

  // OPEN EDIT SESSION FORM
  const openEditForm = (session) => {
    setEditingId(session._id);

    setForm({
      subject: session.subject || "",
      topic: session.topic || "",
      studyDate: formatDateForInput(session.studyDate),
      duration: session.duration || "",
      reminderTime: session.reminderTime || ""
    });

    setShowForm(true);
    setError("");
  };

  // CREATE OR UPDATE SESSION
  const saveSession = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        duration: Number(form.duration)
      };

      if (editingId) {
        await api.put(
          `/sessions/${editingId}`,
          payload,
          authConfig
        );

        setSuccess("Session updated successfully!");
      } else {
        await api.post(
          "/sessions",
          payload,
          authConfig
        );

        setSuccess("New study session added!");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchSessions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save session."
      );
    }
  };

  // COMPLETE OR REOPEN SESSION
  const toggleStatus = async (session) => {
    try {
      const newStatus =
        session.status === "Completed"
          ? "Pending"
          : "Completed";

      await api.put(
        `/sessions/${session._id}`,
        { status: newStatus },
        authConfig
      );

      await fetchSessions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update session."
      );
    }
  };

  // DELETE SESSION
  const deleteSession = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this study session?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/sessions/${id}`, authConfig);

      setSuccess("Session deleted successfully!");
      await fetchSessions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete session."
      );
    }
  };

  // SESSION STATISTICS
  const todaySessions = sessions.filter(
    (session) =>
      getLocalDate(session.studyDate) === today
  );

  const completed = sessions.filter(
    (session) => session.status === "Completed"
  );

  const totalMinutes = completed.reduce(
    (total, session) =>
      total + Number(session.duration || 0),
    0
  );

  const todayCompleted = todaySessions.filter(
    (session) => session.status === "Completed"
  );

  const todayMinutes = todayCompleted.reduce(
    (total, session) =>
      total + Number(session.duration || 0),
    0
  );

  const progress = todaySessions.length
    ? Math.round(
        (todayCompleted.length / todaySessions.length) * 100
      )
    : 0;

  // COMPLETED STUDY MINUTES FOR THE LAST SEVEN DAYS
  const weeklyStudyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const minutes = completed
      .filter((session) => {
        const sessionDate = typeof session.studyDate === "string"
          ? session.studyDate.slice(0, 10)
          : getLocalDate(session.studyDate);
        return sessionDate === dateKey;
      })
      .reduce((total, session) => total + Number(session.duration || 0), 0);

    return {
      dateKey,
      dayLabel: date.toLocaleDateString("en-US", { weekday: "short" }),
      minutes
    };
  });

  const maxWeeklyMinutes = Math.max(60, ...weeklyStudyData.map((day) => day.minutes));

  // SESSION STATUS LABEL
  const getReminderLabel = (session) => {
    if (session.status === "Completed") {
      return "Completed";
    }

    const sessionDate = getLocalDate(session.studyDate);

    if (sessionDate < today) return "Overdue";
    if (sessionDate > today) return "Upcoming";

    if (!session.reminderTime) return "Pending";

    const now = new Date();

    const [hours, minutes] = session.reminderTime
      .split(":")
      .map(Number);

    const reminder = new Date();
    reminder.setHours(hours, minutes, 0, 0);

    return now >= reminder ? "Due Now" : "Pending";
  };

  // LOGIN / REGISTER SCREEN
  if (!token) {
    return (
      <div className="auth-screen">
        <div className="auth-background">
          <div className="glow glow-one"></div>
          <div className="glow glow-two"></div>
        </div>

        <div className="auth-brand">
          <div className="brand-icon">
            <BookOpen size={25} />
          </div>

          <span>
            StudyFlow<span className="brand-dot">.</span>
          </span>
        </div>

        <div className="auth-content">
          <div className="auth-visual">
            <Universe />

            <div className="visual-label">
              <Sparkles size={16} />
              YOUR KNOWLEDGE WORLD
            </div>

            <h1>
              Make every
              <br />
              <span>minute count.</span>
            </h1>

            <p>
              Plan your goals. Explore your potential.
              Build your future.
            </p>
          </div>

          <form className="auth-card" onSubmit={handleAuth}>
            <div className="auth-card-top">
              <span className="eyebrow">
                WELCOME TO STUDYFLOW
              </span>

              <h2>
                {authMode === "login"
                  ? "Welcome back."
                  : "Create your account."}
              </h2>

              <p>
                {authMode === "login"
                  ? "Continue your learning journey."
                  : "Start building your learning journey."}
              </p>
            </div>

            {authMode === "register" && (
              <label className="field">
                Full name

                <div className="input-wrap">
                  <User size={18} />

                  <input
                    required
                    type="text"
                    placeholder="Your name"
                    value={authForm.name}
                    onChange={(e) =>
                      setAuthForm({
                        ...authForm,
                        name: e.target.value
                      })
                    }
                  />
                </div>
              </label>
            )}

            <label className="field">
              Email address

              <div className="input-wrap">
                <Mail size={18} />

                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm({
                      ...authForm,
                      email: e.target.value
                    })
                  }
                />
              </div>
            </label>

            <label className="field">
              Password

              <div className="input-wrap">
                <LockKeyhole size={18} />

                <input
                  required
                  type={showPassword ? "text" : "password"}
                  minLength={6}
                  placeholder="At least 6 characters"
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm({
                      ...authForm,
                      password: e.target.value
                    })
                  }
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>

            {error && (
              <p className="error-msg">{error}</p>
            )}

            {success && (
              <p className="success-msg">{success}</p>
            )}

            <button
              className="primary-btn auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : authMode === "login"
                  ? "Start learning →"
                  : "Create account →"}
            </button>

            <p className="auth-switch">
              {authMode === "login"
                ? "New to StudyFlow?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={() => {
                  setAuthMode(
                    authMode === "login"
                      ? "register"
                      : "login"
                  );

                  setError("");
                  setSuccess("");
                  setShowPassword(false);
                }}
              >
                {authMode === "login"
                  ? "Create account"
                  : "Login"}
              </button>
            </p>
          </form>
        </div>
      </div>
    );
  }

  // MAIN APPLICATION
  return (
    <div className={`app-shell ${theme}-theme`}>

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <BookOpen size={24} />
          </div>

          <span>
            StudyFlow<span className="brand-dot">.</span>
          </span>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <button
          className={
            page === "dashboard"
              ? "nav-item active"
              : "nav-item"
          }
          onClick={() => setPage("dashboard")}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          className={
            page === "reminders"
              ? "nav-item active"
              : "nav-item"
          }
          onClick={() => setPage("reminders")}
        >
          <Bell size={19} />
          Reminders
        </button>

        <button
          className={
            page === "sessions"
              ? "nav-item active"
              : "nav-item"
          }
          onClick={() => setPage("sessions")}
        >
          <CalendarDays size={19} />
          Study sessions
        </button>
        <button
  className={page === "notes" ? "nav-item active" : "nav-item"}
  onClick={() => setPage("notes")}
>
  <StickyNote size={19} />
  Smart Notes
</button>
<button
  className={page === "settings" ? "nav-item active" : "nav-item"}
  onClick={() => setPage("settings")}
>
  <SettingsIcon size={19} />
  Settings
</button>
        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase() || "S"}
            </div>

            <div className="profile-info">
              <strong>{user?.name || "Student"}</strong>
              <span>Learning explorer</span>
            </div>
          </div>

          <button className="logout-btn" onClick={logout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-date">
              YOUR PERSONAL LEARNING SPACE
            </span>

            <h2>
              {page === "reminders"
                ? "Your reminders"
                : page === "sessions"
                  ? "Study sessions"
                  : "Overview"}
            </h2>
          </div>

          <button
            className="add-top-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            New session
          </button>
        </header>

        {error && (
          <div className="notice error-notice">
            {error}

            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="notice success-notice">
            {success}

            <button onClick={() => setSuccess("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* DASHBOARD PAGE */}
        {page === "dashboard" && (
          <>
            <section className="welcome-banner">
              <div className="welcome-copy">
                <span className="eyebrow">
                  <Sparkles size={15} />
                  YOUR NEXT CHAPTER STARTS HERE
                </span>

                <h1>
                  Hello, {user?.name?.split(" ")[0] || "Explorer"}.
                  <br />
                  <span>Ready to level up?</span>
                </h1>

                <p>
                  Small steps every day create extraordinary
                  results. Let's make today count.
                </p>

                <button
                  className="banner-btn"
                  onClick={openAddForm}
                >
                  <Plus size={17} />
                  Plan your next session
                </button>
              </div>

              <div className="banner-art">
                <Universe />

                <div className="orbit-caption">
                  <BookOpen size={16} />
                  YOUR STUDY WORLD
                </div>
              </div>
            </section>

            {/* STATISTICS */}
            <section className="stats-grid">
              <StatCard
                icon={<BookOpen />}
                title="Total sessions"
                value={sessions.length}
                detail="Your planned learning"
                color="purple"
              />

              <StatCard
                icon={<CheckCircle2 />}
                title="Completed"
                value={completed.length}
                detail="Sessions completed"
                color="green"
              />

              <StatCard
                icon={<Clock3 />}
                title="Study minutes"
                value={totalMinutes}
                detail="Time invested"
                color="blue"
              />

              <StatCard
                icon={<Flame />}
                title="Today's progress"
                value={`${progress}%`}
                detail={`${todayCompleted.length}/${todaySessions.length} completed`}
                color="orange"
              />
            </section>

            {/* PROGRESS AND TODAY'S SESSIONS */}
            <section className="dashboard-grid">
              <div className="panel progress-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">
                      DAILY PERFORMANCE
                    </span>
                    <h3>Your progress</h3>
                  </div>

                  <Target size={22} />
                </div>

                <div
                  className="progress-circle"
                  style={{
                    "--progress": `${progress}%`
                  }}
                >
                  <div className="progress-inner">
                    <strong>{progress}%</strong>
                    <span>COMPLETED</span>
                  </div>
                </div>

                <div className="progress-details">
                  <div>
                    <span>Completed sessions</span>
                    <strong>{todayCompleted.length}</strong>
                  </div>

                  <div>
                    <span>Study minutes today</span>
                    <strong>{todayMinutes} min</strong>
                  </div>
                </div>
              </div>

              <div className="panel today-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">
                      YOUR SCHEDULE
                    </span>
                    <h3>Today's sessions</h3>
                  </div>

                  <button
                    className="text-btn"
                    onClick={() => setPage("sessions")}
                  >
                    View all →
                  </button>
                </div>

                {todaySessions.length === 0 ? (
                  <EmptyState
                    message="Your day is an open canvas."
                    sub="Add a study session to get started."
                    onAdd={openAddForm}
                  />
                ) : (
                  <div className="session-list">
                    {todaySessions.map((session) => (
                      <SessionItem
                        key={session._id}
                        session={session}
                        onToggle={toggleStatus}
                        onEdit={openEditForm}
                        onDelete={deleteSession}
                        getLabel={getReminderLabel}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* WEEKLY STUDY PROGRESS CHART */}
            <section className="panel weekly-chart-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">LAST 7 DAYS</span>
                  <h3>Weekly study progress</h3>
                </div>
                <BookOpen size={22} />
              </div>

              <div className="weekly-chart">
                {weeklyStudyData.map((day) => {
                  const barHeight = day.minutes > 0
                    ? Math.max(8, (day.minutes / maxWeeklyMinutes) * 100)
                    : 3;

                  return (
                    <div className="chart-day" key={day.dateKey}>
                      <span className="chart-value">
                        {day.minutes > 0 ? `${day.minutes}m` : "0m"}
                      </span>
                      <div className="chart-bar-track">
                        <div
                          className="chart-bar"
                          style={{ height: `${barHeight}%` }}
                          title={`${day.minutes} study minutes`}
                        />
                      </div>
                      <span className="chart-label">{day.dayLabel}</span>
                    </div>
                  );
                })}
              </div>
              <p className="chart-footnote">
                Shows completed study minutes for each day.
              </p>
            </section>
          </>
        )}

        {/* REMINDERS PAGE */}
        {page === "reminders" && (
          <section className="panel all-sessions">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">STAY ON TRACK</span>
                <h3>Upcoming reminders</h3>
              </div>

              <button
                type="button"
                className="primary-btn notification-btn"
                onClick={enableNotifications}
                disabled={notificationPermission === "granted"}
              >
                <Bell size={17} />
                {notificationPermission === "granted"
                  ? "Notifications enabled"
                  : notificationPermission === "unsupported"
                    ? "Notifications unavailable"
                    : "Enable notifications"}
              </button>
            </div>

            {notificationPermission === "denied" && (
              <p className="notification-note">
                Notifications are blocked in your browser settings. Allow them for this site to receive reminders.
              </p>
            )}

            {sessions.filter(
              (session) =>
                session.status !== "Completed" &&
                getLocalDate(session.studyDate) >= today
            ).length === 0 ? (
              <EmptyState
                message="No upcoming reminders."
                sub="Create a study session to schedule a reminder."
                onAdd={openAddForm}
              />
            ) : (
              <div className="session-list full-list">
                {sessions
                  .filter(
                    (session) =>
                      session.status !== "Completed" &&
                      getLocalDate(session.studyDate) >= today
                  )
                  .sort(
                    (a, b) =>
                      new Date(a.studyDate) - new Date(b.studyDate)
                  )
                  .map((session) => (
                    <SessionItem
                      key={session._id}
                      session={session}
                      onToggle={toggleStatus}
                      onEdit={openEditForm}
                      onDelete={deleteSession}
                      getLabel={getReminderLabel}
                    />
                  ))}
              </div>
            )}
          </section>
        )}

        {/* ALL STUDY SESSIONS */}
        {page === "sessions" && (
          <section className="panel all-sessions">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">
                  YOUR LEARNING PLAN
                </span>

                <h3>All study sessions</h3>
              </div>

              <button
                className="primary-btn"
                onClick={openAddForm}
              >
                <Plus size={17} />
                Add session
              </button>
            </div>

            {sessions.length === 0 ? (
              <EmptyState
                message="Your learning journey starts here."
                sub="Create your first study session."
                onAdd={openAddForm}
              />
            ) : (
              <div className="session-list full-list">
                {[...sessions]
                  .sort(
                    (a, b) =>
                      new Date(a.studyDate) -
                      new Date(b.studyDate)
                  )
                  .map((session) => (
                    <SessionItem
                      key={session._id}
                      session={session}
                      onToggle={toggleStatus}
                      onEdit={openEditForm}
                      onDelete={deleteSession}
                      getLabel={getReminderLabel}
                    />
                  ))}
              </div>
            )}
          </section>
        )}

        <footer className="footer">
          <span>STUDYFLOW © 2026</span>
          <span>Designed for curious minds ✦</span>
        </footer>
        {page === "notes" && <SmartNotes />}

{page === "settings" && (
  <Settings
    user={user}
    notificationPermission={notificationPermission}
    onEnableNotifications={enableNotifications}
    theme={theme}
    onThemeChange={changeTheme}
  />
)}
      </main>

      {/* ADD / EDIT SESSION MODAL */}
      {showForm && (
        <div className="modal-overlay">
          <form
            className="session-modal"
            onSubmit={saveSession}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">
                  BUILD YOUR LEARNING PLAN
                </span>

                <h2>
                  {editingId
                    ? "Edit session"
                    : "New study session"}
                </h2>
              </div>

              <button
                type="button"
                className="close-btn"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <label className="field">
              Subject

              <input
                required
                type="text"
                placeholder="e.g. Electronics"
                value={form.subject}
                onChange={(e) =>
                  setForm({
                    ...form,
                    subject: e.target.value
                  })
                }
              />
            </label>

            <label className="field">
              Topic

              <input
                required
                type="text"
                placeholder="e.g. Operational Amplifiers"
                value={form.topic}
                onChange={(e) =>
                  setForm({
                    ...form,
                    topic: e.target.value
                  })
                }
              />
            </label>

            <div className="form-row">
              <label className="field">
                Study date

                <input
                  required
                  type="date"
                  value={form.studyDate}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      studyDate: e.target.value
                    })
                  }
                />
              </label>

              <label className="field">
                Duration (minutes)

                <input
                  required
                  type="number"
                  min="1"
                  placeholder="60"
                  value={form.duration}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      duration: e.target.value
                    })
                  }
                />
              </label>
            </div>

            <label className="field">
              Reminder time

              <input
                required
                type="time"
                value={form.reminderTime}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reminderTime: e.target.value
                  })
                }
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-btn"
              >
                {editingId
                  ? "Save changes"
                  : "Create session"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// STATISTICS CARD
function StatCard({
  icon,
  title,
  value,
  detail,
  color
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        {icon}
      </div>

      <span className="stat-title">{title}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-detail">{detail}</span>
    </div>
  );
}

// STUDY SESSION ITEM
function SessionItem({
  session,
  onToggle,
  onEdit,
  onDelete,
  getLabel
}) {
  const label = getLabel(session);

  return (
    <div
      className={`session-item ${
        session.status === "Completed"
          ? "is-completed"
          : ""
      }`}
    >
      <button
        type="button"
        className="check-btn"
        onClick={() => onToggle(session)}
        title="Toggle completion"
      >
        {session.status === "Completed"
          ? <CheckCircle2 />
          : <Circle />}
      </button>

      <div className="session-main">
        <strong>{session.subject}</strong>
        <span>{session.topic}</span>

        <small>
          <CalendarDays size={13} />

          {new Date(session.studyDate).toLocaleDateString()}

          <Clock3 size={13} />

          {session.reminderTime || "No reminder"}
          · {session.duration} min
        </small>
      </div>

      <span
        className={`status-pill ${
          label.toLowerCase().replace(/\s+/g, "-")
        }`}
      >
        {label}
      </span>

      <div className="session-actions">
        <button
          type="button"
          onClick={() => onEdit(session)}
          title="Edit"
        >
          <Pencil size={16} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(session._id)}
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

// EMPTY SESSION MESSAGE
function EmptyState({
  message,
  sub,
  onAdd
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <CalendarDays size={27} />
      </div>

      <h3>{message}</h3>
      <p>{sub}</p>

      <button
        className="text-btn"
        onClick={onAdd}
      >
        + Create a session
      </button>
    </div>
  );
}

export default App;