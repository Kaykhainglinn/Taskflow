export function isTaskOverdue(task, today, currentTime) {
  if (!task?.due_date || !today || task.status === "completed") return false;
  if (task.due_date < today) return true;
  return Boolean(
    task.due_date === today &&
      task.due_time &&
      currentTime &&
      task.due_time.slice(0, 5) < currentTime,
  );
}
