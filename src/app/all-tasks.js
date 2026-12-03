"use client";

import TaskCollectionPage from "./components/pages/TaskCollectionPage.js";

export default function AllTasksPage(props) {
  return <TaskCollectionPage {...props} page="All tasks" />;
}
