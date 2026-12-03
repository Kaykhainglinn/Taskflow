"use client";

import { CheckCheck, History, ListTodo, Plus } from "lucide-react";
import TaskRow from "../TaskRow.js";

const categoryColor = { Design: "violet", Development: "blue", Marketing: "orange", Personal: "green" };

export default function TaskCollectionPage({
  page,
  tasks,
  taskGroups,
  activeCount,
  pendingCount,
  inProgressCount,
  statusFilter,
  setStatusFilter,
  dueFilter,
  setDueFilter,
  hasCategories,
  onAddTask,
  onStatus,
  onEndTask,
  onEdit,
  onDelete,
  today,
  currentTime,
}) {
  const isHistory = page === "History";
  const isUpcoming = page === "Upcoming";
  const isOverdue = page === "Overdue";
  const title = isHistory
    ? "Completed history"
    : page === "Upcoming"
      ? "Upcoming tasks"
      : isOverdue
        ? "Overdue tasks"
        : "All tasks";
  const description = isHistory
    ? "A record of the tasks you’ve finished."
    : page === "Upcoming"
      ? "Tasks with a future due date that haven’t started yet."
      : isOverdue
        ? "Past-due tasks that still need your attention."
        : "Your active tasks, organized by category.";
  return (
    <div className="page-content feature-page">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">YOUR TASKS</span>
          <h1>{title}</h1>
          <p className="welcome-sub">{description}</p>
        </div>
        {!isHistory && !isOverdue && (
          <button
            className="button button-primary add-button"
            onClick={onAddTask}
          >
            <Plus size={17} /> New task
          </button>
        )}
      </div>
      {isHistory ? (
        <div className="history-summary">
          <CheckCheck size={18} />
          <span>
            <b>{tasks.length}</b> completed{" "}
            {tasks.length === 1 ? "task" : "tasks"}
          </span>
        </div>
      ) : (
        <div className="collection-toolbar">
          {!isUpcoming && !isOverdue && (
            <div className="task-tabs">
              <button
                className={statusFilter === "all" ? "chosen" : ""}
                onClick={() => setStatusFilter("all")}
              >
                All <span>{activeCount}</span>
              </button>
              <button
                className={statusFilter === "pending" ? "chosen" : ""}
                onClick={() => setStatusFilter("pending")}
              >
                To do <span>{pendingCount}</span>
              </button>
              <button
                className={statusFilter === "in_progress" ? "chosen" : ""}
                onClick={() => setStatusFilter("in_progress")}
              >
                In progress <span>{inProgressCount}</span>
              </button>
            </div>
          )}
          <div className="collection-filters">
            {!isUpcoming && (
              <label>
                Status{" "}
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">Any status</option>
                  <option value="pending">To do</option>
                  <option value="in_progress">In progress</option>
                </select>
              </label>
            )}
            {!isOverdue && (
              <label>
                Due date{" "}
                <select
                  value={dueFilter}
                  onChange={(event) => setDueFilter(event.target.value)}
                >
                  <option value="any">Any date</option>
                  {isUpcoming ? (
                    <option value="next7">Next 7 days</option>
                  ) : (
                    <>
                      <option value="next7">Next 7 days</option>
                      <option value="overdue">Overdue</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="unscheduled">Unscheduled</option>
                    </>
                  )}
                </select>
              </label>
            )}
          </div>
        </div>
      )}
      {tasks.length ? (
        <div className="collection-groups">
          {taskGroups.map((group) => (
            <section
              className="task-category-card collection-category"
              key={group.name}
            >
              <header className="task-category-header">
                <div>
                  <span
                    className={`category-dot ${categoryColor[group.name] || "pink"}`}
                  />
                  <h3>{group.name}</h3>
                  <span className="group-count">{group.tasks.length}</span>
                </div>
              </header>
              <div className="category-task-list">
                {group.tasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    today={today}
                    currentTime={currentTime}
                    onStatus={onStatus}
                    onEndTask={onEndTask}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="collection-empty">
          <span className="schedule-empty-icon">
            {isHistory ? <History size={24} /> : <ListTodo size={24} />}
          </span>
          <h2>
            {isHistory
              ? "No completed tasks yet"
              : page === "Upcoming"
                ? "Nothing due soon"
                : isOverdue
                  ? "No overdue tasks"
                  : hasCategories
                    ? "No tasks match these filters"
                    : "Create a category first"}
          </h2>
          <p>
            {isHistory
              ? "When you finish a task, it will be saved here."
              : page === "Upcoming"
                ? "Tasks with due dates will appear here."
                : isOverdue
                  ? "Tasks will appear here when their due date or scheduled time passes."
                  : hasCategories
                    ? "Try another search or adjust the filters."
                    : "Create a category, then add your first task."}
          </p>
          {!isHistory && !isOverdue && (
            <button className="button button-primary" onClick={onAddTask}>
              <Plus size={16} />{" "}
              {hasCategories ? "Add a task" : "Create a category"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
