"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";

export default function WeeklyAnalyticsPage({
  chartData,
  completedThisWeek,
  activeCount,
  overdueCount,
  completionRate,
}) {
  return (
    <div className="page-content feature-page">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">YOUR PROGRESS</span>
          <h1>Weekly analytics</h1>
          <p className="welcome-sub">
            A simple view of how your week is moving.
          </p>
        </div>
      </div>
      <div className="analytics-summary-grid">
        <article>
          <span>COMPLETED THIS WEEK</span>
          <b>{completedThisWeek}</b>
          <small>Tasks finished over the last 7 days</small>
        </article>
        <article>
          <span>ACTIVE TASKS</span>
          <b>{activeCount}</b>
          <small>Tasks still on your list</small>
        </article>
        <article>
          <span>OVERDUE</span>
          <b>{overdueCount}</b>
          <small>Tasks past their due date</small>
        </article>
        <article>
          <span>COMPLETION RATE</span>
          <b>{completionRate}%</b>
          <small>Of all tasks completed</small>
        </article>
      </div>
      <section className="analytics-chart-panel">
        <div className="calendar-heading">
          <div>
            <span className="eyebrow">LAST 7 DAYS</span>
            <h2>Tasks completed</h2>
          </div>
        </div>
        <div className="analytics-chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="weeklyAnalyticsFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#dd91ad" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#dd91ad" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#f0dfe7" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9a8490", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid #efdce5",
                  background: "#fff",
                  color: "#493b44",
                  fontSize: 13,
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                name="Completed"
                stroke="#ce7899"
                strokeWidth={3}
                fill="url(#weeklyAnalyticsFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
