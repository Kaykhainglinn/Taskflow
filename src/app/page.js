"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  Clock3,
  LayoutDashboard,
  ListTodo,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const categories = [
  "All tasks",
  "Design",
  "Development",
  "Marketing",
  "Personal",
];
const EMPTY_TASKS = [];
const statusLabel = {
  pending: "To do",
  in_progress: "In progress",
  completed: "Completed",
};
const categoryColor = {
  Design: "violet",
  Development: "blue",
  Marketing: "orange",
  Personal: "green",
};
const initials = (name = "You") =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function dateLabel(value) {
  if (!value) return "No due date";
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(value, days) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

function EmptyState({ onAdd }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <ListTodo size={21} />
      </div>
      <strong>Nothing on your plate</strong>
      <span>Add a task to make a little progress.</span>
      <button className="button button-primary" onClick={onAdd}>
        <Plus size={16} /> Add a task
      </button>
    </div>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const result =
      mode === "signup"
        ? await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: name } },
          })
        : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) setError(result.error.message);
    else if (mode === "signup" && !result.data.session)
      setError("Check your inbox to confirm your email, then sign in.");
    else if (result.data.user) onAuth(result.data.user);
  }
  return (
    <main className="auth-shell">
      <div className="auth-art">
        <div className="auth-brand">
          <span className="brand-mark">
            <CheckCheck size={19} />
          </span>{" "}
          daymark
        </div>
        <div className="auth-copy">
          <span className="eyebrow">A calmer way to get things done</span>
          <h1>
            Make room for
            <br />
            <em>good work.</em>
          </h1>
          <p>
            Your plans, priorities, and small wins—together in one thoughtful
            place.
          </p>
        </div>
        <div className="auth-art-foot">
          <span>01 / YOUR SPACE, YOUR PACE</span>
          <span>✳</span>
        </div>
        <div className="art-orb orb-one" />
        <div className="art-orb orb-two" />
      </div>
      <section className="auth-panel">
        <div className="mobile-brand">
          <span className="brand-mark">
            <CheckCheck size={18} />
          </span>{" "}
          daymark
        </div>
        <div className="auth-form-wrap">
          <span className="eyebrow">
            {mode === "signin" ? "WELCOME BACK" : "GET STARTED"}
          </span>
          <h2>
            {mode === "signin"
              ? "Sign in to your space"
              : "Create your account"}
          </h2>
          <p className="muted">
            {mode === "signin"
              ? "Pick up right where you left off."
              : "A little more focus starts here."}
          </p>
          <form onSubmit={submit} className="auth-form">
            {mode === "signup" && (
              <label>
                Your name
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                />
              </label>
            )}
            <label>
              Email address
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
            </label>
            {error && <p className="auth-error">{error}</p>}
            <button
              disabled={busy}
              className="button button-primary auth-submit"
            >
              {busy
                ? "One moment…"
                : mode === "signin"
                  ? "Sign in"
                  : "Create account"}
              <ArrowUpRight size={16} />
            </button>
          </form>
          <p className="auth-switch">
            {mode === "signin" ? "New to daymark?" : "Already have an account?"}{" "}
            <button
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError("");
              }}
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
          <span className="auth-secure">
            <span className="secure-dot" /> Your tasks are private to your
            account
          </span>
        </div>
        <div className="auth-legal">
          Your account is protected with Supabase authentication.
        </div>
      </section>
    </main>
  );
}

function TaskModal({ task, initialCategory, categories: taskCategories, onClose, onSave, onDelete, saving }) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [category, setCategory] = useState(task?.category || initialCategory || "Design");
  const [status, setStatus] = useState(task?.status || "pending");
  const [dueDate, setDueDate] = useState(task?.due_date || "");
  const [dueTime, setDueTime] = useState(task?.due_time || "");
  const [tags, setTags] = useState((task?.tags || []).join(", "));
  const [assignee, setAssignee] = useState(task?.assignee || "");
  function submit(event) {
    event.preventDefault();
    onSave({
      title: title.trim(),
      description: description.trim(),
      category,
      status,
      due_date: dueDate || null,
      due_time: dueTime || null,
      tags: tags
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
      assignee: assignee.trim() || null,
    });
  }
  return (
    <div
      className="modal-scrim"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section className="task-modal">
        <header className="modal-header">
          <div>
            <span className="eyebrow">
              {task ? "MAKE AN UPDATE" : "A NEW LITTLE THING"}
            </span>
            <h2>{task ? "Edit task" : "Add a task"}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <form onSubmit={submit}>
          <label className="field-label">
            Task name
            <input
              autoFocus
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to get done?"
            />
          </label>
          <label className="field-label">
            A few details <span className="optional">optional</span>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a note or a little context…"
            />
          </label>
          <div className="form-row">
            <label className="field-label">
              Category
              <input
                list="task-category-options"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Choose or type a category"
                required
              />
              <datalist id="task-category-options">
                {taskCategories.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </label>
            <label className="field-label">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {Object.entries(statusLabel).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-row">
            <label className="field-label">
              Due date
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </label>
            <label className="field-label">
              Time <span className="optional">optional</span>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </label>
          </div>
          <div className="form-row">
            <label className="field-label">
              Tags <span className="optional">comma separated</span>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="research, launch"
              />
            </label>
            <label className="field-label">
              Related person
              <input
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Name or email"
              />
            </label>
          </div>
          <footer className="modal-footer">
            {task?.id && (
              <button
                type="button"
                className="button button-danger modal-delete"
                onClick={() => {
                  onDelete(task);
                  onClose();
                }}
              >
                <Trash2 size={15} /> Delete task
              </button>
            )}
            <button
              type="button"
              className="button button-quiet"
              onClick={onClose}
            >
              Cancel
            </button>
            <button disabled={saving} className="button button-primary">
              <Check size={15} />
              {saving ? "Saving…" : task ? "Save changes" : "Add task"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function TaskRow({ task, today, onStatus, onEdit, onDelete }) {
  const done = task.status === "completed";
  return (
    <article className={`task-row ${done ? "is-done" : ""}`}>
      <button
        className={`task-check ${done ? "checked" : ""}`}
        aria-label={done ? "Mark pending" : "Mark completed"}
        onClick={() => onStatus(task, done ? "pending" : "completed")}
      >
        {done && <Check size={13} />}
      </button>
      <button className="task-main" onClick={() => onEdit(task)}>
        <span className="task-title">{task.title}</span>
        {task.description && (
          <span className="task-description">{task.description}</span>
        )}
        <span className="task-meta">
          <span
            className={`category-pill ${categoryColor[task.category] || "violet"}`}
          >
            <span /> {task.category || "Personal"}
          </span>
          {(task.tags || []).slice(0, 2).map((tag) => (
            <span key={tag} className="tag-chip">
              #{tag}
            </span>
          ))}
          {task.due_date && (
            <span className="task-schedule-mobile">
              <CalendarDays size={12} /> {dateLabel(task.due_date)}
              {task.due_time && ` · ${task.due_time.slice(0, 5)}`}
            </span>
          )}
        </span>
      </button>
      <div className="task-status">
        <select
          aria-label="Task status"
          className={`status-select status-${task.status}`}
          value={task.status}
          onChange={(e) => onStatus(task, e.target.value)}
        >
          {Object.entries(statusLabel).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div
        className={`task-due ${task.due_date && today && task.due_date < today && !done ? "overdue" : ""}`}
      >
        {task.due_date ? (
          <>
            <CalendarDays size={14} />
            <span>
              {dateLabel(task.due_date)}
              {task.due_time && ` · ${task.due_time.slice(0, 5)}`}
            </span>
          </>
        ) : (
          <span className="due-empty">—</span>
        )}
      </div>
      <div className="task-assignee">
        {task.assignee ? (
          <span className="assignee-avatar" title={task.assignee}>
            {initials(task.assignee)}
          </span>
        ) : (
          <span className="unassigned">—</span>
        )}
      </div>
      <div className="task-actions">
        <button
          className="icon-button small"
          onClick={() => onEdit(task)}
          aria-label="Edit task"
        >
          <MoreHorizontal size={17} />
        </button>
        <button
          className="icon-button small delete-action"
          onClick={() => onDelete(task)}
          aria-label="Delete task"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}

export default function Home() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(!supabase);
  const [tasksOwnerId, setTasksOwnerId] = useState(null);
  const [today, setToday] = useState("");
  const [selectedDay, setSelectedDay] = useState("all");
  const [page, setPage] = useState("Overview");
  const [category, setCategory] = useState("All tasks");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dueFilter, setDueFilter] = useState("any");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const searchRef = useRef(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setUser(data.session?.user || null))
      .finally(() => setReady(true));
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user || null),
    );
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(localDateString(new Date()));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    function onShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        setFiltersOpen(false);
        setNotificationsOpen(false);
      }
    }
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);
  useEffect(() => {
    if (!user || !supabase) return;
    let active = true;
    supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) showToast(error.message);
        else {
          setTasks(data || []);
          setTasksOwnerId(user.id);
        }
      });
    const channel = supabase
      .channel(`tasks-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setTasks((current) =>
            payload.eventType === "DELETE"
              ? current.filter((item) => item.id !== payload.old.id)
              : payload.eventType === "INSERT"
                ? [
                    payload.new,
                    ...current.filter((item) => item.id !== payload.new.id),
                  ]
                : current.map((item) =>
                    item.id === payload.new.id ? payload.new : item,
                  ),
          );
        },
      )
      .subscribe();
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [user]);
  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  }
  async function saveTask(values) {
    if (!user || !supabase) return;
    setSaving(true);
    const result = modal?.id
      ? await supabase
          .from("tasks")
          .update(values)
          .eq("id", modal.id)
          .select()
          .single()
      : await supabase
          .from("tasks")
          .insert({ ...values, user_id: user.id })
          .select()
          .single();
    setSaving(false);
    if (result.error) {
      showToast(result.error.message);
      return;
    }
    if (modal?.id)
      setTasks((current) =>
        current.map((item) => (item.id === modal.id ? result.data : item)),
      );
    else setTasks((current) => [result.data, ...current]);
    setModal(null);
    showToast(modal?.id ? "Task updated" : "Task added to your list");
  }
  async function updateStatus(task, status) {
    const result = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", task.id)
      .select()
      .single();
    if (result.error) showToast(result.error.message);
    else
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? result.data : item)),
      );
  }
  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    const { error } = await supabase.from("tasks").delete().eq("id", task.id);
    if (error) showToast(error.message);
    else {
      setTasks((current) => current.filter((item) => item.id !== task.id));
      showToast("Task deleted");
    }
  }
  const ownedTasks = tasksOwnerId === user?.id ? tasks : EMPTY_TASKS;
  const filtered = useMemo(
    () =>
      ownedTasks.filter((task) => {
        const matchesCategory =
          category === "All tasks" || task.category === category;
        const matchesStatus =
          statusFilter === "all" || task.status === statusFilter;
        const matchesDue =
          dueFilter === "any" ||
          (dueFilter === "scheduled" && Boolean(task.due_date)) ||
          (dueFilter === "unscheduled" && !task.due_date) ||
          (dueFilter === "overdue" && Boolean(today && task.due_date && task.due_date < today && task.status !== "completed")) ||
          (dueFilter === "next7" && Boolean(today && task.due_date && task.due_date >= today && task.due_date <= shiftDate(today, 7)));
        const query = search.toLowerCase();
        return (
          matchesCategory &&
          matchesStatus &&
          matchesDue &&
          (!query ||
            `${task.title} ${task.description || ""} ${(task.tags || []).join(" ")} ${task.assignee || ""}`
              .toLowerCase()
              .includes(query))
        );
      }),
    [ownedTasks, category, statusFilter, dueFilter, today, search],
  );
  const categoryOptions = [
    ...new Set([
      ...categories.slice(1),
      ...ownedTasks.map((task) => task.category).filter(Boolean),
    ]),
  ];
  const pending = ownedTasks.filter((task) => task.status === "pending").length;
  const inProgress = ownedTasks.filter(
    (task) => task.status === "in_progress",
  ).length;
  const completed = ownedTasks.filter(
    (task) => task.status === "completed",
  ).length;
  const dueSoon = ownedTasks.filter(
    (task) =>
      today &&
      task.due_date &&
      task.due_date >= today &&
      task.due_date <= shiftDate(today, 7) &&
      task.status !== "completed",
  ).length;
  const chartData = useMemo(() => {
    if (!today) return [];
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(`${shiftDate(today, index - 6)}T12:00:00`);
      const key = localDateString(date);
      return {
        day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
        count: ownedTasks.filter(
          (task) =>
            task.status === "completed" &&
            (task.updated_at || task.created_at)?.slice(0, 10) === key,
        ).length,
      };
    });
  }, [ownedTasks, today]);
  const dateOptions = useMemo(() => {
    if (!today) return [];
    return Array.from({ length: 8 }, (_, index) => {
      const value = shiftDate(today, index);
      const date = new Date(`${value}T12:00:00`);
      return {
        value,
        day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
        number: date.getDate(),
        month: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
      };
    });
  }, [today]);
  if (!supabase)
    return (
      <main className="config-screen">
        <div className="config-card">
          <div className="brand">
            <span className="brand-mark">
              <CheckCheck size={19} />
            </span>{" "}
            daymark
          </div>
          <span className="eyebrow">ONE QUICK SETUP</span>
          <h1>Connect your Supabase project</h1>
          <p>
            Add your project URL and publishable key to the environment so
            Daymark can securely save each person’s private task list.
          </p>
          <div className="env-code">
            NEXT_PUBLIC_SUPABASE_URL=…
            <br />
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=…
          </div>
          <p className="config-foot">
            Then run the SQL in <code>supabase/schema.sql</code> in your
            Supabase SQL editor.
          </p>
        </div>
      </main>
    );
  if (!ready)
    return (
      <main className="loading-screen">
        <span className="brand-mark">
          <CheckCheck size={19} />
        </span>
        <span>Getting your space ready…</span>
      </main>
    );
  if (!user) return <AuthScreen onAuth={setUser} />;
  const viewTitle = page === "Upcoming" ? "Upcoming tasks" : "My Tasks";
  const dateFilteredTasks = selectedDay === "all"
    ? filtered
    : filtered.filter((task) => task.due_date === selectedDay);
  const pageTasks =
    page === "Upcoming"
      ? dateFilteredTasks.filter((task) => task.due_date && task.status !== "completed")
      : dateFilteredTasks;
  const taskGroups = categoryOptions.map((name) => ({
    name,
    tasks: pageTasks.filter((task) => task.category === name),
  }));
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <CheckCheck size={19} />
          </span>{" "}
          daymark
        </div>
        <div className="workspace-label">
          YOUR WORKSPACE <span className="workspace-badge">PERSONAL</span>
        </div>
        <nav className="main-nav">
          <button
            className={page === "Overview" ? "active" : ""}
            onClick={() => setPage("Overview")}
          >
            <LayoutDashboard size={17} /> Overview
          </button>
          <button
            className={page === "All tasks" ? "active" : ""}
            onClick={() => {
              setPage("All tasks");
              setCategory("All tasks");
            }}
          >
            <ListTodo size={17} /> All tasks{" "}
            <span className="nav-count">{ownedTasks.length}</span>
          </button>
          <button
            className={page === "Upcoming" ? "active" : ""}
            onClick={() => setPage("Upcoming")}
          >
            <CalendarDays size={17} /> Upcoming{" "}
            <span className="nav-count">{dueSoon || ""}</span>
          </button>
        </nav>
        <div className="side-divider" />
        <div className="side-section-head">
          <span>YOUR CATEGORIES</span>
          <button
            className="icon-button tiny"
            onClick={() => {
              setModal({});
            }}
            aria-label="Add a task"
            title="Add a task"
          >
            <Plus size={15} />
          </button>
        </div>
        <nav className="category-nav">
          {categoryOptions.map((item) => (
            <button
              key={item}
              className={category === item ? "selected" : ""}
              onClick={() => {
                setCategory(category === item ? "All tasks" : item);
                setPage("All tasks");
              }}
            >
              <span className={`category-dot ${categoryColor[item]}`} />
              {item}
              <span className="nav-count">
                {ownedTasks.filter(
                  (task) =>
                    task.category === item && task.status !== "completed",
                ).length || ""}
              </span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="tip-card">
            <span className="tip-spark">
              <Sparkles size={14} />
            </span>
            <strong>A gentle reminder</strong>
            <p>Small steps still move you forward.</p>
          </div>
          <button
            className="profile-row"
            onClick={() => supabase.auth.signOut()}
          >
            <span className="profile-avatar">
              {initials(user.user_metadata?.full_name || user.email)}
            </span>
            <span className="profile-copy">
              <b>{user.user_metadata?.full_name || user.email.split("@")[0]}</b>
              <small>{user.email}</small>
            </span>
            <LogOut size={15} className="logout-icon" />
          </button>
        </div>
      </aside>
      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            My workspace <span>/</span> <b>{page}</b>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                ref={searchRef}
                aria-label="Search tasks"
                placeholder="Search anything…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <kbd>⌘ K</kbd>
            </div>
            <button
              className="icon-button notification"
              aria-label="Notifications"
              onClick={() => setNotificationsOpen((open) => !open)}
              aria-expanded={notificationsOpen}
            >
              <Bell size={17} />
              <i />
            </button>
            {notificationsOpen && (
              <div className="notification-menu">
                <div className="popover-title">Coming up</div>
                {ownedTasks
                  .filter((task) => task.due_date && task.status !== "completed")
                  .slice(0, 4).length ? (
                  ownedTasks
                    .filter((task) => task.due_date && task.status !== "completed")
                    .slice(0, 4)
                    .map((task) => (
                      <button
                        key={task.id}
                        className="notification-item"
                        onClick={() => {
                          setPage("Upcoming");
                          setNotificationsOpen(false);
                        }}
                      >
                        <span className="notification-dot" />
                        <span>
                          <b>{task.title}</b>
                          <small>
                            {dateLabel(task.due_date)}
                            {task.due_time ? ` · ${task.due_time.slice(0, 5)}` : ""}
                          </small>
                        </span>
                      </button>
                    ))
                ) : (
                  <p className="notification-empty">No scheduled tasks yet.</p>
                )}
              </div>
            )}
            <span className="top-avatar">
              {initials(user.user_metadata?.full_name || user.email)}
            </span>
          </div>
        </header>
        <div className="page-content">
          <div className="welcome-row">
            <div>
              <span className="eyebrow">A LITTLE SPACE FOR YOUR PLANS</span>
              <h1>{viewTitle}<span className="date-title">{selectedDay === "all" ? "All dates" : dateLabel(selectedDay)}</span></h1>
              <p className="welcome-sub">Keep your day moving, one task at a time.</p>
            </div>
            <button
              className="button button-primary add-button"
              onClick={() => setModal({})}
            >
              <Plus size={17} /> New task
            </button>
          </div>
          <div className="date-strip" aria-label="Choose a task date">
            <button className={`date-chip date-chip-all ${selectedDay === "all" ? "selected" : ""}`} onClick={() => setSelectedDay("all")}>
              <span>VIEW</span><b>All</b><small>Tasks</small>
            </button>
            {dateOptions.map((date) => (
              <button key={date.value} className={`date-chip ${selectedDay === date.value ? "selected" : ""}`} onClick={() => setSelectedDay(date.value)}>
                <span>{date.day}</span><b>{date.number}</b><small>{date.month}</small>
              </button>
            ))}
          </div>
          <div className="stats-grid">
            <article className="stat-card">
              <div className="stat-top">
                <span>IN YOUR LIST</span>
                <span className="stat-icon stat-violet">
                  <ListTodo size={17} />
                </span>
              </div>
              <div className="stat-value">
                {ownedTasks.length}
                <span className="stat-trend">
                  <ArrowUpRight size={13} /> total
                </span>
              </div>
              <p>Everything you’re keeping track of</p>
            </article>
            <article className="stat-card">
              <div className="stat-top">
                <span>IN PROGRESS</span>
                <span className="stat-icon stat-blue">
                  <Activity size={17} />
                </span>
              </div>
              <div className="stat-value">
                {inProgress}
                <span className="stat-trend">
                  <span className="trend-dot blue" /> active
                </span>
              </div>
              <p>Work that’s moving along</p>
            </article>
            <article className="stat-card">
              <div className="stat-top">
                <span>COMPLETED</span>
                <span className="stat-icon stat-green">
                  <CheckCheck size={17} />
                </span>
              </div>
              <div className="stat-value">
                {completed}
                <span className="stat-trend">
                  <ArrowUpRight size={13} /> wins
                </span>
              </div>
              <p>Little things you’ve wrapped up</p>
            </article>
            <article className="stat-card">
              <div className="stat-top">
                <span>COMING UP</span>
                <span className="stat-icon stat-orange">
                  <Clock3 size={17} />
                </span>
              </div>
              <div className="stat-value">
                {dueSoon}
                <span className="stat-trend">next 7 days</span>
              </div>
              <p>Tasks with a date on the calendar</p>
            </article>
          </div>
          <div className="content-grid">
            <section className="tasks-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">YOUR PLANS, IN ONE PLACE</span>
                  <h2>{selectedDay === "all" ? "Task cards" : `Schedule · ${dateLabel(selectedDay)}`}</h2>
                </div>
                <button
                  className="button button-outline"
                  onClick={() => {
                    setPage("All tasks");
                    setCategory("All tasks");
                    setSelectedDay("all");
                  }}
                >
                  View all <ArrowUpRight size={14} />
                </button>
              </div>
              <div className="task-toolbar">
                <div className="task-tabs">
                  <button
                    className={statusFilter === "all" ? "chosen" : ""}
                    onClick={() => setStatusFilter("all")}
                  >
                    All <span>{ownedTasks.length}</span>
                  </button>
                  <button
                    className={statusFilter === "pending" ? "chosen" : ""}
                    onClick={() => setStatusFilter("pending")}
                  >
                    To do <span>{pending}</span>
                  </button>
                  <button
                    className={statusFilter === "in_progress" ? "chosen" : ""}
                    onClick={() => setStatusFilter("in_progress")}
                  >
                    In progress <span>{inProgress}</span>
                  </button>
                </div>
                <div className="filter-wrap">
                  <button
                    className="filter-button"
                    onClick={() => setFiltersOpen((open) => !open)}
                    aria-expanded={filtersOpen}
                  >
                    <SlidersHorizontal size={16} />
                    <span>Filters</span>
                    <ChevronDown size={14} />
                  </button>
                  {filtersOpen && (
                    <div className="filter-menu">
                      <label>
                        Status
                        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                          <option value="all">Any status</option>
                          <option value="pending">To do</option>
                          <option value="in_progress">In progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </label>
                      <label>
                        Schedule
                        <select value={dueFilter} onChange={(event) => setDueFilter(event.target.value)}>
                          <option value="any">Any date</option>
                          <option value="next7">Next 7 days</option>
                          <option value="overdue">Overdue</option>
                          <option value="scheduled">Has a due date</option>
                          <option value="unscheduled">No due date</option>
                        </select>
                      </label>
                      <button className="clear-filters" onClick={() => {
                        setStatusFilter("all");
                        setDueFilter("any");
                        setCategory("All tasks");
                        setFiltersOpen(false);
                      }}>Clear filters</button>
                    </div>
                  )}
                </div>
              </div>
              <div className="schedule-layout">
                <div className="schedule-time-rail" aria-hidden="true">
                  {["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM"].map((time) => <span key={time}>{time}</span>)}
                </div>
                <div className="task-groups-grid">
                  {taskGroups.map((group) => (
                    <section className="task-category-card" key={group.name}>
                      <header className="task-category-header">
                        <div><span className={`category-dot ${categoryColor[group.name] || "pink"}`} /><h3>{group.name}</h3><span className="group-count">{group.tasks.length}</span></div>
                        <button className="group-add" aria-label={`Add task to ${group.name}`} onClick={() => setModal({ category: group.name })}><Plus size={16} /></button>
                      </header>
                      <div className="category-task-list">
                        {group.tasks.length ? group.tasks.map((task) => (
                          <TaskRow key={task.id} task={task} today={today} onStatus={updateStatus} onEdit={(item) => setModal(item)} onDelete={deleteTask} />
                        )) : (
                          <div className="category-empty"><span>No tasks here yet</span><button onClick={() => setModal({ category: group.name })}><Plus size={14} /> Add a task</button></div>
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
              <div className="task-list-foot">
                <span>
                  Showing{" "}
                  <b>
                    {pageTasks.length
                      ? Math.min(
                          pageTasks.length,
                          page === "Overview" ? 6 : pageTasks.length,
                        )
                      : 0}
                  </b>{" "}
                  of <b>{pageTasks.length}</b> tasks
                </span>
                <button
                  onClick={() => {
                    setPage("All tasks");
                    setCategory("All tasks");
                    setSelectedDay("all");
                  }}
                >
                  See all tasks <ArrowUpRight size={13} />
                </button>
              </div>
            </section>
            <aside className="right-column">
              <section className="chart-panel">
                <div className="panel-heading chart-heading">
                  <div>
                    <span className="eyebrow">YOUR MOMENTUM</span>
                    <h2>Progress this week</h2>
                  </div>
                </div>
                <div className="chart-summary">
                  <strong>{completed}</strong>
                  <span>tasks completed</span>
                  <span className="chart-period">
                    <span className="trend-dot green" /> this week
                  </span>
                </div>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 8, right: 0, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="progressFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#77e3f8"
                            stopOpacity={0.25}
                          />
                          <stop
                            offset="100%"
                            stopColor="#77e3f8"
                            stopOpacity={0.015}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#27303c" />
                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#aeb9c8", fontSize: 12 }}
                      />
                      <Tooltip
                        cursor={{ stroke: "#77e3f8", strokeDasharray: "3 3" }}
                        contentStyle={{
                          borderRadius: 9,
                          border: "1px solid #354150",
                          background: "#141b25",
                          color: "#f2f6fb",
                          fontSize: 13,
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="count"
                        name="Completed"
                        stroke="#77e3f8"
                        strokeWidth={3}
                        fill="url(#progressFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="chart-foot">
                  <span>Keep showing up. It adds up.</span>
                  <span className="chart-bloom">✳</span>
                </div>
              </section>
              <section className="focus-panel">
                <div className="focus-heading">
                  <span className="focus-icon">
                    <Sparkles size={16} />
                  </span>
                  <span>YOUR FOCUS</span>
                </div>
                <div className="focus-quote">
                  “You don’t have to see the whole staircase, just take the
                  first step.”
                </div>
                <div className="focus-author">— MARTIN LUTHER KING JR.</div>
                <div className="focus-progress">
                  <div>
                    <span>TODAY’S PROGRESS</span>
                    <b>
                      {ownedTasks.length
                        ? Math.round((completed / ownedTasks.length) * 100)
                        : 0}
                      %
                    </b>
                  </div>
                  <div className="progress-track">
                    <span
                      style={{
                        width: `${ownedTasks.length ? Math.round((completed / ownedTasks.length) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <small>
                    {completed} of {ownedTasks.length} tasks complete
                  </small>
                </div>
              </section>
            </aside>
          </div>
          <footer className="page-footer">
            <span>
              Made for a little more breathing room <span>✳</span>
            </span>
            <span>
              <CircleHelp size={14} /> Need a hand?
            </span>
          </footer>
        </div>
      </section>
      {modal && (
        <TaskModal
          task={modal.id ? modal : null}
        initialCategory={modal.category}
        categories={categoryOptions}
          onClose={() => setModal(null)}
          onSave={saveTask}
        onDelete={deleteTask}
          saving={saving}
        />
      )}
      {toast && (
        <div className="toast">
          <Check size={15} />
          {toast}
          <button onClick={() => setToast("")}>
            <X size={14} />
          </button>
        </div>
      )}
    </main>
  );
}
