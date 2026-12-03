"use client";

import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import TaskRow from "./components/TaskRow.js";

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function dateLabel(value) {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`));
}

export default function CalendarPage({
  today,
  tasks,
  selectedDate,
  monthOffset,
  setMonthOffset,
  onSelectDate,
  onAddTask,
  onStatus,
  onEndTask,
  onEdit,
  onDelete,
}) {
  if (!today)
    return (
      <div className="page-content feature-page">
        <div className="loading-screen">Preparing your calendar…</div>
      </div>
    );
  const base = new Date(`${today}T12:00:00`);
  const monthStart = new Date(
    base.getFullYear(),
    base.getMonth() + monthOffset,
    1,
    12,
  );
  const monthEnd = new Date(
    base.getFullYear(),
    base.getMonth() + monthOffset + 1,
    0,
    12,
  );
  const start = new Date(monthStart);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return {
      key: localDateString(date),
      date,
      inMonth: date.getMonth() === monthStart.getMonth(),
    };
  });
  const activeDate = selectedDate === "all" ? today : selectedDate;
  const dayTasks = tasks
    .filter((task) => task.due_date === activeDate)
    .sort((a, b) => (a.due_time || "").localeCompare(b.due_time || ""));
  const monthLabel = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(monthStart);
  function moveMonth(amount) {
    const next = new Date(
      base.getFullYear(),
      base.getMonth() + monthOffset + amount,
      1,
      12,
    );
    setMonthOffset((value) => value + amount);
    onSelectDate(localDateString(next));
  }
  return (
    <div className="page-content feature-page">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">PLAN YOUR TIME</span>
          <h1>Calendar</h1>
          <p className="welcome-sub">
            See what’s scheduled and choose a day to review.
          </p>
        </div>
        <button
          className="button button-primary add-button"
          onClick={onAddTask}
        >
          <Plus size={17} /> New task
        </button>
      </div>
      <section className="calendar-panel">
        <div className="calendar-heading">
          <div>
            <h2>{monthLabel}</h2>
            <span>Select a date to see its tasks</span>
          </div>
          <div className="calendar-controls">
            <button
              className="icon-button"
              onClick={() => moveMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              className="button button-outline"
              onClick={() => {
                setMonthOffset(0);
                onSelectDate(today);
              }}
            >
              Today
            </button>
            <button
              className="icon-button"
              onClick={() => moveMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div className="calendar-grid calendar-weekdays">
          {"Mon Tue Wed Thu Fri Sat Sun".split(" ").map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="calendar-grid calendar-days">
          {days.map(({ key, date, inMonth }) => {
            const dayTasks = tasks.filter((task) => task.due_date === key);
            return (
              <button
                key={key}
                className={`calendar-day${inMonth ? "" : " outside-month"}${key === activeDate ? " selected" : ""}${key === today ? " today" : ""}`}
                onClick={() => onSelectDate(key)}
                aria-label={`${new Intl.DateTimeFormat("en", { dateStyle: "full" }).format(date)}, ${dayTasks.length} tasks`}
              >
                <span>{date.getDate()}</span>
                {dayTasks.length > 0 && (
                  <small>
                    {dayTasks.length} {dayTasks.length === 1 ? "task" : "tasks"}
                  </small>
                )}
              </button>
            );
          })}
        </div>
      </section>
      <section className="calendar-day-panel">
        <div className="calendar-heading">
          <div>
            <span className="eyebrow">YOUR SCHEDULE</span>
            <h2>{dateLabel(activeDate)}</h2>
          </div>
          <button className="button button-outline" onClick={onAddTask}>
            <Plus size={15} /> Add task
          </button>
        </div>
        {dayTasks.length ? (
          <div className="category-task-list">
            {dayTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={today}
                onStatus={onStatus}
                onEndTask={onEndTask}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        ) : (
          <p className="calendar-no-tasks">No tasks scheduled for this day.</p>
        )}
      </section>
    </div>
  );
}
