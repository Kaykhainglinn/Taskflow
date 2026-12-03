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
  CircleAlert,
  CircleHelp,
  Clock3,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import TaskRow from "./components/TaskRow.js";
import AllTasksPage from "./all-tasks.js";
import CalendarPage from "./calendar.js";
import HistoryPage from "./history.js";
import OverduePage from "./overdue.js";
import ProfilePage from "./profile.js";
import UpcomingPage from "./upcoming.js";
import WeeklyAnalyticsPage from "./weekly-analytics.js";
import { isTaskOverdue } from "./lib/task-date.js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const ALL_CATEGORIES = "All tasks";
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

function timeLabel(value) {
  if (!value) return "";
  const [hourText, minuteText = "00"] = value.slice(0, 5).split(":");
  const hour = Number(hourText);
  if (!Number.isFinite(hour)) return value;
  return `${hour % 12 || 12}:${minuteText} ${hour >= 12 ? "PM" : "AM"}`;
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

function TaskModal({
  task,
  initialCategory,
  initialDueDate,
  categories: taskCategories,
  onClose,
  onSave,
  onDelete,
  saving,
}) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [category, setCategory] = useState(
    task?.category || initialCategory || taskCategories[0] || "",
  );
  const [status, setStatus] = useState(task?.status || "pending");
  const [dueDate, setDueDate] = useState(
    task?.due_date || initialDueDate || "",
  );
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
            <span className="field-label-heading">
              A few details <span className="optional">optional</span>
            </span>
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
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="" disabled>
                  Choose a category
                </option>
                {taskCategories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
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
              <span className="field-label-heading">
                Time <span className="optional">optional</span>
              </span>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </label>
          </div>
          <div className="form-row">
            <label className="field-label">
              <span className="field-label-heading">
                Tags <span className="optional">comma separated</span>
              </span>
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
                onClick={async () => {
                  const deleted = await onDelete(task);
                  if (deleted) onClose();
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

export default function Home() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [userCategories, setUserCategories] = useState([]);
  const [categoriesOwnerId, setCategoriesOwnerId] = useState(null);
  const [ready, setReady] = useState(!supabase);
  const [tasksOwnerId, setTasksOwnerId] = useState(null);
  const [today, setToday] = useState("");
  const [selectedDay, setSelectedDay] = useState("all");
  const [page, setPage] = useState("Overview");
  const [calendarMonthOffset, setCalendarMonthOffset] = useState(0);
  const [currentTime, setCurrentTime] = useState("");
  const [category, setCategory] = useState("All tasks");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dueFilter, setDueFilter] = useState("any");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [categoryMoveTarget, setCategoryMoveTarget] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);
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
    function updateClock() {
      const now = new Date();
      setToday(localDateString(now));
      setCurrentTime(
        `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      );
    }
    updateClock();
    const timer = window.setInterval(updateClock, 60_000);
    return () => window.clearInterval(timer);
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
    async function refreshTasks() {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) {
        showToast(error.message);
      } else {
        setTasks(data || []);
        setTasksOwnerId(user.id);
      }
    }
    function refreshWhenVisible() {
      if (document.visibilityState === "visible") refreshTasks();
    }
    refreshTasks();
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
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
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      supabase.removeChannel(channel);
    };
  }, [user]);
  useEffect(() => {
    if (!user || !supabase) return;
    let active = true;
    supabase
      .from("user_categories")
      .select("name")
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) showToast(error.message);
        else {
          setUserCategories((data || []).map((item) => item.name));
          setCategoriesOwnerId(user.id);
        }
      });
    return () => {
      active = false;
    };
  }, [user]);
  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  }
  function openTaskView(nextPage) {
    setPage(nextPage);
    setCategory(ALL_CATEGORIES);
    setStatusFilter("all");
    setDueFilter("any");
    setSelectedDay("all");
    setSearch("");
    setFiltersOpen(false);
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
  function openEditCategory(name) {
    setEditingCategory(name);
    setCategoryName(name);
    setCategoryModalOpen(true);
  }
  function openDeleteCategory(name) {
    setCategoryToDelete(name);
    setCategoryMoveTarget(categoryOptions.find((item) => item !== name) || "");
  }
  async function saveCategory(event) {
    event.preventDefault();
    const name = categoryName.trim().replace(/\s+/g, " ");
    if (!user || !supabase || !name) return;
    if (name.length > 40) {
      showToast("Category names can be up to 40 characters.");
      return;
    }
    if (
      categoryOptions.some(
        (item) =>
          item !== editingCategory &&
          item.toLowerCase() === name.toLowerCase(),
      )
    ) {
      showToast("That category already exists.");
      return;
    }
    setSavingCategory(true);
    if (editingCategory) {
      const { error: categoryError } = await supabase
        .from("user_categories")
        .update({ name })
        .eq("user_id", user.id)
        .eq("name", editingCategory);
      if (categoryError) {
        setSavingCategory(false);
        showToast(
          categoryError.code === "23505"
            ? "That category already exists."
            : categoryError.message,
        );
        return;
      }
      const { error: taskError } = await supabase
        .from("tasks")
        .update({ category: name })
        .eq("user_id", user.id)
        .eq("category", editingCategory);
      if (taskError) {
        await supabase
          .from("user_categories")
          .update({ name: editingCategory })
          .eq("user_id", user.id)
          .eq("name", name);
        setSavingCategory(false);
        showToast(taskError.message);
        return;
      }
      setUserCategories((current) =>
        current.map((item) => (item === editingCategory ? name : item)),
      );
      setTasks((current) =>
        current.map((task) =>
          task.category === editingCategory ? { ...task, category: name } : task,
        ),
      );
      if (category === editingCategory) setCategory(name);
      setSavingCategory(false);
      setEditingCategory(null);
      setCategoryName("");
      setCategoryModalOpen(false);
      showToast(`“${name}” category updated`);
      return;
    }
    const { error } = await supabase
      .from("user_categories")
      .insert({ user_id: user.id, name });
    setSavingCategory(false);
    if (error) {
      showToast(
        error.code === "23505"
          ? "That category already exists."
          : error.message,
      );
      return;
    }
    setUserCategories((current) => [...current, name]);
    setCategoriesOwnerId(user.id);
    setCategory(ALL_CATEGORIES);
    setCategoryName("");
    setCategoryModalOpen(false);
    showToast(`“${name}” category created`);
  }
  async function deleteCategory() {
    if (!user || !supabase || !categoryToDelete) return;
    const tasksToMove = ownedTasks.filter(
      (task) => task.category === categoryToDelete,
    );
    if (tasksToMove.length && !categoryMoveTarget) return;
    setSavingCategory(true);
    let movedTasks = [];
    if (tasksToMove.length) {
      const { data, error } = await supabase
        .from("tasks")
        .update({ category: categoryMoveTarget })
        .eq("user_id", user.id)
        .eq("category", categoryToDelete)
        .select("id");
      if (error) {
        setSavingCategory(false);
        showToast(error.message);
        return;
      }
      movedTasks = data || [];
    }
    const { error } = await supabase
      .from("user_categories")
      .delete()
      .eq("user_id", user.id)
      .eq("name", categoryToDelete);
    if (error) {
      if (movedTasks.length) {
        await supabase
          .from("tasks")
          .update({ category: categoryToDelete })
          .eq("user_id", user.id)
          .in("id", movedTasks.map((task) => task.id));
      }
      setSavingCategory(false);
      showToast(error.message);
      return;
    }
    if (tasksToMove.length) {
      setTasks((current) =>
        current.map((task) =>
          task.category === categoryToDelete
            ? { ...task, category: categoryMoveTarget }
            : task,
        ),
      );
    }
    setUserCategories((current) =>
      current.filter((item) => item !== categoryToDelete),
    );
    if (category === categoryToDelete) setCategory(ALL_CATEGORIES);
    setSavingCategory(false);
    setCategoryToDelete(null);
    showToast(`“${categoryToDelete}” category deleted`);
  }
  async function updateStatus(task, status) {
    const result = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", task.id)
      .select()
      .single();
    if (result.error) {
      showToast(result.error.message);
      return false;
    } else {
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? result.data : item)),
      );
      if (page === "History" && status !== "completed")
        openTaskView("All tasks");
      return true;
    }
  }
  async function endTask(task) {
    const success = await updateStatus(task, "completed");
    if (!success) return;
    openTaskView("History");
    showToast("Task completed and saved in History");
  }
  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return false;
    const { error } = await supabase.from("tasks").delete().eq("id", task.id);
    if (error) {
      showToast(error.message);
      return false;
    } else {
      setTasks((current) => current.filter((item) => item.id !== task.id));
      showToast("Task deleted");
      return true;
    }
  }
  async function saveProfile(displayName) {
    if (!user || !supabase)
      return { error: "Your profile is unavailable right now." };
    const { data, error } = await supabase.auth.updateUser({
      data: { ...user.user_metadata, full_name: displayName },
    });
    if (error) return { error: error.message };
    setUser(data.user);
    return { error: "" };
  }
  const ownedTasks = tasksOwnerId === user?.id ? tasks : EMPTY_TASKS;
  const activeTasks = ownedTasks.filter((task) => task.status !== "completed");
  const historyTasks = ownedTasks
    .filter((task) => task.status === "completed")
    .sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""));
  const filtered = useMemo(
    () => {
      const query = search
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      return ownedTasks.filter((task) => {
        const matchesCategory =
          category === "All tasks" || task.category === category;
        const matchesStatus =
          statusFilter === "all" || task.status === statusFilter;
        const matchesDue =
          dueFilter === "any" ||
          (dueFilter === "scheduled" && Boolean(task.due_date)) ||
          (dueFilter === "unscheduled" && !task.due_date) ||
          (dueFilter === "overdue" &&
            isTaskOverdue(task, today, currentTime)) ||
          (dueFilter === "next7" &&
            Boolean(
              today &&
              task.due_date &&
              task.due_date >= today &&
              task.due_date <= shiftDate(today, 7),
            ));
        const searchableText = `${task.title} ${task.description || ""} ${task.category || ""} ${(task.tags || []).join(" ")} ${task.assignee || ""} ${task.due_date || ""} ${task.due_time || ""}`
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        return (
          matchesCategory &&
          matchesStatus &&
          matchesDue &&
          query.every((term) => searchableText.includes(term))
        );
      });
    },
    [ownedTasks, category, statusFilter, dueFilter, today, currentTime, search],
  );
  const categoryOptions =
    categoriesOwnerId === user?.id
      ? [
          ...new Set([
            ...userCategories,
            ...ownedTasks.map((task) => task.category).filter(Boolean),
          ]),
        ]
      : [];
  const pending = ownedTasks.filter((task) => task.status === "pending").length;
  const inProgress = ownedTasks.filter(
    (task) => task.status === "in_progress",
  ).length;
  const completed = ownedTasks.filter(
    (task) => task.status === "completed",
  ).length;
  const upcomingCount = ownedTasks.filter(
    (task) =>
      task.status === "pending" &&
      task.due_date &&
      !isTaskOverdue(task, today, currentTime),
  ).length;
  const overdueCount = ownedTasks.filter((task) =>
    isTaskOverdue(task, today, currentTime),
  ).length;
  const completedToday = ownedTasks.filter(
    (task) =>
      task.status === "completed" &&
      task.updated_at &&
      localDateString(new Date(task.updated_at)) === today,
  ).length;
  const chartData = useMemo(() => {
    if (!today) return [];
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(`${shiftDate(today, index - 6)}T12:00:00`);
      const key = localDateString(date);
      return {
        day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
        count: ownedTasks.filter((task) => {
          const completedAt = task.updated_at || task.created_at;
          return (
            task.status === "completed" &&
            completedAt &&
            localDateString(new Date(completedAt)) === key
          );
        }).length,
      };
    });
  }, [ownedTasks, today]);
  const completedThisWeek = chartData.reduce((sum, day) => sum + day.count, 0);
  const completionRate = ownedTasks.length
    ? Math.round((completed / ownedTasks.length) * 100)
    : 0;
  const calendarTasks = filtered.filter(
    (task) => task.due_date && task.status !== "completed",
  );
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
  const viewTitle =
    page === "Upcoming"
      ? "Upcoming tasks"
      : page === "Overdue"
        ? "Overdue tasks"
      : page === "Overview"
        ? "Overview"
        : "My Tasks";
  const dateFilteredTasks =
    selectedDay === "all"
      ? filtered
      : filtered.filter((task) => task.due_date === selectedDay);
  const pageTasks =
    page === "Upcoming"
      ? dateFilteredTasks.filter(
          (task) =>
            task.due_date &&
            task.status === "pending" &&
            !isTaskOverdue(task, today, currentTime),
        )
      : page === "History"
        ? filtered
            .filter((task) => task.status === "completed")
            .sort((a, b) =>
              (b.updated_at || "").localeCompare(a.updated_at || ""),
            )
        : page === "Overdue"
          ? dateFilteredTasks.filter((task) =>
              isTaskOverdue(task, today, currentTime),
            )
        : dateFilteredTasks.filter((task) => task.status !== "completed");
  const displayedTasks =
    page === "Overview" ? pageTasks.slice(0, 6) : pageTasks;
  const taskGroups = categoryOptions
    .map((name) => ({
      name,
      tasks: displayedTasks.filter((task) => task.category === name),
    }))
    .filter((group) => group.tasks.length > 0);
  const collectionProps = {
    tasks: pageTasks,
    taskGroups,
    activeCount: activeTasks.length,
    pendingCount: pending,
    inProgressCount: inProgress,
    statusFilter,
    setStatusFilter,
    dueFilter,
    setDueFilter,
    hasCategories: categoryOptions.length > 0,
    onAddTask: () => categoryOptions.length
      ? setModal({
          category: category === ALL_CATEGORIES ? categoryOptions[0] : category,
          due_date: page === "Upcoming" ? today || null : null,
        })
      : setCategoryModalOpen(true),
    onStatus: updateStatus,
    onEndTask: endTask,
    onEdit: setModal,
    onDelete: deleteTask,
    today,
    currentTime,
  };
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
            onClick={() => openTaskView("Overview")}
          >
            <LayoutDashboard size={17} /> Overview
          </button>
          <button
            className={page === "All tasks" ? "active" : ""}
            onClick={() => openTaskView("All tasks")}
          >
            <ListTodo size={17} /> All tasks{" "}
            <span className="nav-count">{activeTasks.length}</span>
          </button>
          <button
            className={page === "Upcoming" ? "active" : ""}
            onClick={() => openTaskView("Upcoming")}
          >
            <CalendarDays size={17} /> Upcoming{" "}
            <span className="nav-count">{upcomingCount || ""}</span>
          </button>
          <button
            className={page === "Overdue" ? "active" : ""}
            onClick={() => openTaskView("Overdue")}
          >
            <CircleAlert size={17} /> Overdue{" "}
            <span className="nav-count overdue-nav-count">
              {overdueCount || ""}
            </span>
          </button>
          <button
            className={page === "Calendar" ? "active" : ""}
            onClick={() => {
              openTaskView("Calendar");
              setCalendarMonthOffset(0);
              setSelectedDay(today || "all");
            }}
          >
            <CalendarDays size={17} /> Calendar
          </button>
          <button
            className={page === "History" ? "active" : ""}
            onClick={() => openTaskView("History")}
          >
            <CheckCheck size={17} /> History{" "}
            <span className="nav-count">{historyTasks.length || ""}</span>
          </button>
          <button
            className={page === "Analytics" ? "active" : ""}
            onClick={() => openTaskView("Analytics")}
          >
            <Activity size={17} /> Weekly analytics
          </button>
          <button
            className={page === "Profile" ? "active" : ""}
            onClick={() => setPage("Profile")}
          >
            <UserRound size={17} /> Profile
          </button>
        </nav>
        <div className="side-divider" />
        <div className="side-section-head">
          <span>YOUR CATEGORIES</span>
          <button
            className="icon-button tiny"
            onClick={() => {
              setEditingCategory(null);
              setCategoryName("");
              setCategoryModalOpen(true);
            }}
            aria-label="Create a category"
            title="Create a category"
          >
            <Plus size={15} />
          </button>
        </div>
        <nav className="category-nav">
          {!categoryOptions.length && (
            <p className="category-nav-empty">
              Create a category to organize your tasks.
            </p>
          )}
          {categoryOptions.map((item) => (
            <div className="category-nav-item" key={item}>
              <button
                className={`category-select ${category === item ? "selected" : ""}`}
                onClick={() => {
                  setCategory(category === item ? "All tasks" : item);
                  setPage("All tasks");
                  setStatusFilter("all");
                  setDueFilter("any");
                  setSelectedDay("all");
                  setSearch("");
                }}
              >
                <span
                  className={`category-dot ${categoryColor[item] || "pink"}`}
                />
                <span className="category-name">{item}</span>
                <span className="nav-count">
                  {ownedTasks.filter(
                    (task) =>
                      task.category === item && task.status !== "completed",
                  ).length || ""}
                </span>
              </button>
              <span className="category-actions">
                <button
                  className="category-action"
                  aria-label={`Edit ${item} category`}
                  title={`Edit ${item}`}
                  onClick={() => openEditCategory(item)}
                >
                  <Pencil size={13} />
                </button>
                <button
                  className="category-action category-delete-action"
                  aria-label={`Delete ${item} category`}
                  title={`Delete ${item}`}
                  onClick={() => openDeleteCategory(item)}
                >
                  <Trash2 size={13} />
                </button>
              </span>
            </div>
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
          <div className="profile-row">
            <button
              className="profile-info"
              onClick={() => setPage("Profile")}
              aria-label="Open profile"
            >
              <span className="profile-avatar">
                {initials(user.user_metadata?.full_name || user.email)}
              </span>
              <span className="profile-copy">
                <b>
                  {user.user_metadata?.full_name || user.email.split("@")[0]}
                </b>
                <small>{user.email}</small>
              </span>
            </button>
            <button
              className="profile-logout"
              onClick={() => supabase.auth.signOut()}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={16} className="logout-icon" />
            </button>
          </div>
        </div>
      </aside>
      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            My workspace <span>/</span> <b>{page}</b>
          </div>
          <div className="top-actions">
            {!["Profile", "Analytics"].includes(page) && (
              <div className="search-box">
                <Search size={16} />
                <input
                  ref={searchRef}
                  aria-label="Search tasks"
                  placeholder="Search anything…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    className="search-clear"
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                  >
                    <X size={14} />
                  </button>
                )}
                <kbd>⌘ K</kbd>
              </div>
            )}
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
                  .filter(
                    (task) =>
                      task.due_date &&
                      task.status === "pending" &&
                      !isTaskOverdue(task, today, currentTime),
                  )
                  .slice(0, 4).length ? (
                  ownedTasks
                    .filter(
                      (task) =>
                        task.due_date &&
                        task.status === "pending" &&
                        !isTaskOverdue(task, today, currentTime),
                    )
                    .slice(0, 4)
                    .map((task) => (
                      <button
                        key={task.id}
                        className="notification-item"
                        onClick={() => {
                          openTaskView("Upcoming");
                          setSelectedDay(task.due_date);
                          setNotificationsOpen(false);
                        }}
                      >
                        <span className="notification-dot" />
                        <span>
                          <b>{task.title}</b>
                          <small>
                            {dateLabel(task.due_date)}
                            {task.due_time
                              ? ` · ${task.due_time.slice(0, 5)}`
                              : ""}
                          </small>
                        </span>
                      </button>
                    ))
                ) : (
                  <p className="notification-empty">No scheduled tasks yet.</p>
                )}
              </div>
            )}
            <button
              className="top-avatar profile-avatar-button"
              onClick={() => setPage("Profile")}
              aria-label="Open profile"
              title="Open profile"
            >
              {initials(user.user_metadata?.full_name || user.email)}
            </button>
          </div>
        </header>
        <nav className="mobile-page-nav" aria-label="Main navigation">
          <button
            className={page === "Overview" ? "active" : ""}
            onClick={() => openTaskView("Overview")}
          >
            <LayoutDashboard size={15} /> Overview
          </button>
          <button
            className={page === "All tasks" ? "active" : ""}
            onClick={() => openTaskView("All tasks")}
          >
            <ListTodo size={15} /> All tasks
          </button>
          <button
            className={page === "Upcoming" ? "active" : ""}
            onClick={() => openTaskView("Upcoming")}
          >
            <CalendarDays size={15} /> Upcoming
          </button>
          <button
            className={page === "Overdue" ? "active" : ""}
            onClick={() => openTaskView("Overdue")}
          >
            <CircleAlert size={15} /> Overdue
            {overdueCount > 0 && (
              <span className="mobile-overdue-count">{overdueCount}</span>
            )}
          </button>
          <button
            className={page === "Calendar" ? "active" : ""}
            onClick={() => {
              openTaskView("Calendar");
              setCalendarMonthOffset(0);
              setSelectedDay(today || "all");
            }}
          >
            <CalendarDays size={15} /> Calendar
          </button>
          <button
            className={page === "History" ? "active" : ""}
            onClick={() => openTaskView("History")}
          >
            <CheckCheck size={15} /> History
          </button>
          <button
            className={page === "Analytics" ? "active" : ""}
            onClick={() => openTaskView("Analytics")}
          >
            <Activity size={15} /> Analytics
          </button>
        </nav>
        {page === "Profile" ? (
          <ProfilePage
            user={user}
            onSave={saveProfile}
            onSignOut={() => supabase.auth.signOut()}
          />
        ) : page === "Calendar" ? (
          <CalendarPage
            today={today}
            tasks={calendarTasks}
            selectedDate={selectedDay}
            monthOffset={calendarMonthOffset}
            setMonthOffset={setCalendarMonthOffset}
            onSelectDate={setSelectedDay}
            onAddTask={() =>
              categoryOptions.length
                ? setModal({
                    category: categoryOptions[0],
                    due_date: selectedDay === "all" ? today : selectedDay,
                  })
                : setCategoryModalOpen(true)
            }
            onStatus={updateStatus}
            onEndTask={endTask}
            onEdit={setModal}
            onDelete={deleteTask}
          />
        ) : page === "Analytics" ? (
          <WeeklyAnalyticsPage
            chartData={chartData}
            completedThisWeek={completedThisWeek}
            activeCount={activeTasks.length}
            overdueCount={overdueCount}
            completionRate={completionRate}
          />
        ) : page === "History" ? (
          <HistoryPage {...collectionProps} />
        ) : page === "Overdue" ? (
          <OverduePage {...collectionProps} />
        ) : page === "All tasks" ? (
          <AllTasksPage {...collectionProps} />
        ) : page === "Upcoming" ? (
          <UpcomingPage {...collectionProps} />
        ) : (
          <div className="page-content">
            <div className="welcome-row">
              <div>
                <span className="eyebrow">A LITTLE SPACE FOR YOUR PLANS</span>
                <h1>
                  {viewTitle}
                  <span className="date-title">
                    {selectedDay === "all"
                      ? "All dates"
                      : dateLabel(selectedDay)}
                  </span>
                </h1>
                <p className="welcome-sub">
                  Keep your day moving, one task at a time.
                </p>
              </div>
              <button
                className="button button-primary add-button"
                onClick={() =>
                  categoryOptions.length
                    ? setModal({
                        category:
                          category === ALL_CATEGORIES
                            ? categoryOptions[0]
                            : category,
                        due_date: selectedDay === "all" ? null : selectedDay,
                      })
                    : setCategoryModalOpen(true)
                }
              >
                <Plus size={17} />{" "}
                {categoryOptions.length ? "New task" : "Create category"}
              </button>
            </div>
            <div className="date-strip" aria-label="Choose a task date">
              <button
                className={`date-chip date-chip-all ${selectedDay === "all" ? "selected" : ""}`}
                onClick={() => setSelectedDay("all")}
              >
                <span>VIEW</span>
                <b>All</b>
                <small>Tasks</small>
              </button>
              {dateOptions.map((date) => (
                <button
                  key={date.value}
                  className={`date-chip ${selectedDay === date.value ? "selected" : ""}`}
                  onClick={() => setSelectedDay(date.value)}
                >
                  <span>{date.day}</span>
                  <b>{date.number}</b>
                  <small>{date.month}</small>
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
                  {activeTasks.length}
                  <span className="stat-trend">
                    <ArrowUpRight size={13} /> total
                  </span>
                </div>
                <p>Tasks still on your list</p>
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
                  {upcomingCount}
                  <span className="stat-trend">scheduled</span>
                </div>
                <p>Pending tasks with a future due date</p>
              </article>
            </div>
            <div className="content-grid">
              <section className="tasks-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">YOUR PLANS, IN ONE PLACE</span>
                    <h2>
                      {selectedDay === "all"
                        ? "Task cards"
                        : `Schedule · ${dateLabel(selectedDay)}`}
                    </h2>
                  </div>
                  <button
                    className="button button-outline"
                    onClick={() => openTaskView("All tasks")}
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
                      All <span>{activeTasks.length}</span>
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
                    <button
                      className="history-tab"
                      onClick={() => openTaskView("History")}
                    >
                      Completed <span>{completed}</span>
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
                          <select
                            value={statusFilter}
                            onChange={(event) =>
                              setStatusFilter(event.target.value)
                            }
                          >
                            <option value="all">Any status</option>
                            <option value="pending">To do</option>
                            <option value="in_progress">In progress</option>
                          </select>
                        </label>
                        <label>
                          Schedule
                          <select
                            value={dueFilter}
                            onChange={(event) =>
                              setDueFilter(event.target.value)
                            }
                          >
                            <option value="any">Any date</option>
                            <option value="next7">Next 7 days</option>
                            <option value="overdue">Overdue</option>
                            <option value="scheduled">Has a due date</option>
                            <option value="unscheduled">No due date</option>
                          </select>
                        </label>
                        <button
                          className="clear-filters"
                          onClick={() => {
                            setStatusFilter("all");
                            setDueFilter("any");
                            setCategory("All tasks");
                            setSelectedDay("all");
                            setSearch("");
                            setFiltersOpen(false);
                          }}
                        >
                          Clear filters
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div
                  className={`schedule-layout${pageTasks.length ? "" : " schedule-layout-empty"}`}
                >
                  {pageTasks.length > 0 ? (
                    <div
                      className={`task-groups-grid${taskGroups.length === 1 ? " single-group" : ""}`}
                    >
                      {taskGroups.map((group) => (
                        <section
                          className="task-category-card"
                          key={group.name}
                        >
                          <header className="task-category-header">
                            <div>
                              <span
                                className={`category-dot ${categoryColor[group.name] || "pink"}`}
                              />
                              <h3>{group.name}</h3>
                              <span className="group-count">
                                {group.tasks.length}
                              </span>
                            </div>
                            <button
                              className="group-add"
                              aria-label={`Add task to ${group.name}`}
                              onClick={() =>
                                setModal({
                                  category: group.name,
                                  due_date:
                                    selectedDay === "all" ? null : selectedDay,
                                })
                              }
                            >
                              <Plus size={16} />
                            </button>
                          </header>
                          <div className="category-task-list">
                            {group.tasks.length ? (
                              group.tasks.map((task) => (
                                <TaskRow
                                  key={task.id}
                                  task={task}
                                  today={today}
                                  currentTime={currentTime}
                                  onStatus={updateStatus}
                                  onEndTask={endTask}
                                  onEdit={(item) => setModal(item)}
                                  onDelete={deleteTask}
                                />
                              ))
                            ) : (
                              <div className="category-empty">
                                <span>No tasks here yet</span>
                                <button
                                  onClick={() =>
                                    setModal({
                                      category: group.name,
                                      due_date:
                                        selectedDay === "all"
                                          ? null
                                          : selectedDay,
                                    })
                                  }
                                >
                                  <Plus size={14} /> Add a task
                                </button>
                              </div>
                            )}
                          </div>
                        </section>
                      ))}
                    </div>
                  ) : (
                    <div className="schedule-empty-state">
                      <span className="schedule-empty-icon">
                        <ListTodo size={25} />
                      </span>
                      <h3>
                        {!categoryOptions.length
                          ? "Create a category to get started"
                          : ownedTasks.length
                            ? "No tasks match this view"
                            : "Your task cards will appear here"}
                      </h3>
                      <p>
                        {!categoryOptions.length
                          ? "Make a category that fits your plans, then add tasks to it."
                          : ownedTasks.length
                            ? "Try changing your search or filters."
                            : "Add a task to start filling your schedule."}
                      </p>
                      {!ownedTasks.length && (
                        <button
                          className="primary-button"
                          onClick={() =>
                            categoryOptions.length
                              ? setModal({
                                  category:
                                    category === ALL_CATEGORIES
                                      ? categoryOptions[0]
                                      : category,
                                  due_date:
                                    selectedDay === "all" ? null : selectedDay,
                                })
                              : setCategoryModalOpen(true)
                          }
                        >
                          <Plus size={16} />{" "}
                          {categoryOptions.length
                            ? "Add a task"
                            : "Create a category"}
                        </button>
                      )}
                    </div>
                  )}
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
                  <button onClick={() => openTaskView("All tasks")}>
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
                    <strong>{completedThisWeek}</strong>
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
                          ? Math.round(
                              (completedToday / ownedTasks.length) * 100,
                            )
                          : 0}
                        %
                      </b>
                    </div>
                    <div className="progress-track">
                      <span
                        style={{
                          width: `${ownedTasks.length ? Math.round((completedToday / ownedTasks.length) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <small>{completedToday} tasks completed today</small>
                  </div>
                </section>
              </aside>
            </div>
            <footer className="page-footer">
              <span>
                Made for a little more breathing room <span>✳</span>
              </span>
              <button
                className="help-link"
                onClick={() =>
                  showToast(
                    "Tip: choose a date, category, or filter to narrow your task cards.",
                  )
                }
              >
                <CircleHelp size={14} /> Need a hand?
              </button>
            </footer>
          </div>
        )}
      </section>
      {categoryModalOpen && (
        <div
          className="modal-scrim"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setCategoryModalOpen(false);
              setEditingCategory(null);
            }
          }}
        >
          <section
            className="task-modal category-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
          >
            <header className="modal-header">
              <div>
                <span className="eyebrow">MAKE IT YOURS</span>
                <h2 id="category-modal-title">
                  {editingCategory ? "Edit category" : "Create a category"}
                </h2>
              </div>
              <button
                className="icon-button"
                onClick={() => {
                  setCategoryModalOpen(false);
                  setEditingCategory(null);
                }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </header>
            <form onSubmit={saveCategory}>
              <label className="field-label">
                Category name
                <input
                  autoFocus
                  required
                  maxLength={40}
                  value={categoryName}
                  onChange={(event) => setCategoryName(event.target.value)}
                  placeholder="e.g. Work, Home, Learning"
                />
              </label>
              <div className="modal-footer">
                <button
                  type="button"
                  className="button button-quiet"
                  onClick={() => {
                    setCategoryModalOpen(false);
                    setEditingCategory(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="button button-primary"
                  disabled={savingCategory || !categoryName.trim()}
                >
                  {savingCategory
                    ? editingCategory
                      ? "Saving…"
                      : "Creating…"
                    : editingCategory
                      ? "Save changes"
                      : "Create category"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {categoryToDelete && (
        <div
          className="modal-scrim"
          onMouseDown={(event) =>
            event.target === event.currentTarget &&
            !savingCategory &&
            setCategoryToDelete(null)
          }
        >
          <section
            className="task-modal category-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
          >
            <header className="modal-header">
              <div>
                <span className="eyebrow">CATEGORY SETTINGS</span>
                <h2 id="delete-category-title">Delete “{categoryToDelete}”?</h2>
              </div>
              <button
                className="icon-button"
                onClick={() => setCategoryToDelete(null)}
                aria-label="Close"
                disabled={savingCategory}
              >
                <X size={18} />
              </button>
            </header>
            <div className="category-delete-content">
              {ownedTasks.some((task) => task.category === categoryToDelete) ? (
                <>
                  <p>
                    This category has tasks. Move them to another category
                    before deleting it. Your tasks will be kept.
                  </p>
                  {categoryOptions.filter((item) => item !== categoryToDelete)
                    .length ? (
                    <label className="field-label">
                      Move tasks to
                      <select
                        value={categoryMoveTarget}
                        onChange={(event) =>
                          setCategoryMoveTarget(event.target.value)
                        }
                      >
                        {categoryOptions
                          .filter((item) => item !== categoryToDelete)
                          .map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                      </select>
                    </label>
                  ) : (
                    <p className="category-delete-note">
                      Create another category first so these tasks have a place
                      to go.
                    </p>
                  )}
                </>
              ) : (
                <p>This category is empty and can be safely removed.</p>
              )}
              <div className="modal-footer">
                <button
                  className="button button-quiet"
                  onClick={() => setCategoryToDelete(null)}
                  disabled={savingCategory}
                >
                  Cancel
                </button>
                <button
                  className="button button-danger"
                  onClick={deleteCategory}
                  disabled={
                    savingCategory ||
                    (ownedTasks.some(
                      (task) => task.category === categoryToDelete,
                    ) && !categoryMoveTarget)
                  }
                >
                  {savingCategory ? "Deleting…" : "Delete category"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
      {modal && (
        <TaskModal
          task={modal.id ? modal : null}
          initialCategory={modal.category}
          initialDueDate={modal.due_date}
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
