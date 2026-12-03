"use client";

import TaskCollectionPage from "./components/pages/TaskCollectionPage.js";

export default function OverduePage(props) {
  return <TaskCollectionPage {...props} page="Overdue" />;
}
