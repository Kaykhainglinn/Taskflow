"use client";

import { AlertCircle, CalendarDays, Check, CheckCheck, MoreHorizontal, Trash2 } from "lucide-react";
import { isTaskOverdue } from "../lib/task-date.js";

const statusLabel = { pending: "To do", in_progress: "In progress", completed: "Completed" };
const categoryColor = { Design: "violet", Development: "blue", Marketing: "orange", Personal: "green" };
const initials = (name = "You") => name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
function dateLabel(value) {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`));
}
function timeLabel(value) {
  if (!value) return "";
  const [hourText, minuteText = "00"] = value.slice(0, 5).split(":");
  const hour = Number(hourText);
  if (!Number.isFinite(hour)) return value;
  return `${hour % 12 || 12}:${minuteText} ${hour >= 12 ? "PM" : "AM"}`;
}

export default function TaskRow({ task, today, currentTime, onStatus, onEndTask, onEdit, onDelete }) {
  const done = task.status === "completed";
  const overdue = isTaskOverdue(task, today, currentTime);
  return (
    <article className={`task-row ${done ? "is-done" : ""} ${overdue ? "is-overdue" : ""}`}>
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
              {task.due_time && ` · ${timeLabel(task.due_time)}`}
            </span>
          )}
        </span>
      </button>
      <div className="task-status">
        {overdue && (
          <span className="overdue-task-label">
            <AlertCircle size={13} /> Overdue
          </span>
        )}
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
        {task.status === "completed" ? (
          <span className="completed-task-label">
            <CheckCheck size={13} /> Completed
          </span>
        ) : (
          <button
            className="end-task-button"
            onClick={() => onEndTask(task)}
            title="Mark task as completed"
          >
            <Check size={13} /> End task
          </button>
        )}
      </div>
      <div
        className={`task-due ${overdue ? "overdue" : ""}`}
      >
        {task.due_date ? (
          <>
            <CalendarDays size={14} />
            <span>
              {dateLabel(task.due_date)}
              {task.due_time && ` · ${timeLabel(task.due_time)}`}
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
          title="Edit task"
        >
          <MoreHorizontal size={17} />
        </button>
        <button
          className="icon-button small delete-action"
          onClick={() => onDelete(task)}
          aria-label="Delete task"
          title="Delete task"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}
