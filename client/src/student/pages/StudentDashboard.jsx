import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./styles/StudentDashboard.css";
import dashboardService from "../../services/dashboardService";
import StudentLayout from "../components/StudentLayout";

import { Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

const StudentDashboard = () => {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [taskFilter, setTaskFilter] = useState("ALL");
  const [isActive, setIsActive] = useState(true); // Moved here

  /* ===== CALENDAR STATE ===== */
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    dashboardService.getStudentDashboard().then((res) => {
      setDashboardData(res.data);
    });
  }, []);

  /* ================= FILTERED TASKS ================= */
  const filteredTasks = useMemo(() => {
    if (!dashboardData) return [];

    if (taskFilter === "PERSONAL") {
      return dashboardData.workProgress.filter(
        (t) => t.taskType !== "ADMIN"
      );
    }

    if (taskFilter === "ADMIN") {
      return dashboardData.workProgress.filter(
        (t) => t.taskType === "ADMIN"
      );
    }

    return dashboardData.workProgress;
  }, [dashboardData, taskFilter]);

  /* ================= COUNTS ================= */
  const totalTasks = filteredTasks.length;
  const completed = filteredTasks.filter(t => t.progress === 100).length;
  const inProgress = filteredTasks.filter(t => t.progress > 0 && t.progress < 100).length;
  const pending = filteredTasks.filter(t => t.progress === 0).length;

  /* ================= MONTHLY LINE ================= */
  const monthlyTasks = useMemo(() => {
    const months = Array(12).fill(0);
    filteredTasks.forEach(task => {
      if (task.start) {
        months[new Date(task.start).getMonth()]++;
      }
    });
    return months;
  }, [filteredTasks]);

  const openSummaryTasks = (status) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (taskFilter !== "ALL") params.set("type", taskFilter);
    navigate(`/student/task-summary?${params.toString()}`);
  };

  if (!dashboardData) return <p>Loading dashboard...</p>;

  /* ================= CALENDAR META ================= */
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return (
    <StudentLayout>
      <div className="dashboard-header-row">
        <div className="header-text">
          <h2>Student Dashboard</h2>
          <p>Welcome back, {dashboardData.studentName || "Student"}! Here's what's happening today.</p>

          <div className="header-tabs">
            {["ALL", "PERSONAL", "ADMIN"].map((type) => (
              <button
                key={type}
                className={`tab-btn ${taskFilter === type ? "active" : ""}`}
                onClick={() => setTaskFilter(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* STATS CARDS */}
      <section className="stats-grid">
        <div className="stat-card deep-blue clickable" onClick={() => openSummaryTasks(null)}>
          <div className="stat-content">
            <h3>Total Tasks</h3>
            <span className="stat-number">{totalTasks}</span>
            <p className="stat-sub">↗ 4% from last week</p>
          </div>
        </div>

        <div className="stat-card light-blue clickable" onClick={() => openSummaryTasks("IN_PROGRESS")}>
          <div className="stat-content">
            <h3>In Progress</h3>
            <span className="stat-number">{inProgress}</span>
            <p className="stat-sub">🕒 2 due today</p>
          </div>
        </div>

        <div className="stat-card red clickable" onClick={() => openSummaryTasks("PENDING")}>
          <div className="stat-content">
            <h3>Pending</h3>
            <span className="stat-number">{pending}</span>
            <p className="stat-sub">! Action required</p>
          </div>
        </div>

        <div className="stat-card green clickable" onClick={() => openSummaryTasks("COMPLETED")}>
          <div className="stat-content">
            <h3>Completed</h3>
            <span className="stat-number">{completed}</span>
            <p className="stat-sub">✔ 50% completion rate</p>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT GRID */}
      <div className="main-grid">

        {/* ROW 1 LEFT: TOTAL WORK (Line Chart) */}
        <div className="grid-item line-chart-box">
          <div className="box-header">
            <h3>Total Work</h3>
            <div className="dot-indicators">
              <span className="dot purple"></span> Tasks
            </div>
          </div>

          <div className="chart-container-line">
            <Line
              data={{
                labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                datasets: [{
                  label: "Tasks",
                  data: monthlyTasks,
                  borderColor: "#8b5cf6", // Purple like image
                  backgroundColor: "rgba(139, 92, 246, 0.1)",
                  tension: 0.4, // Smooth curve
                  pointRadius: 0,
                  fill: true
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { display: false }, ticks: { font: { size: 10 } } },
                  y: { display: false } // Hide Y axis as per image 1 style
                }
              }}
            />
          </div>

          <div className="chart-footer-centered">
            <h4>Work Progress</h4>
            <p>Activity tracked over the current year</p>
          </div>
        </div>

        {/* ROW 1 RIGHT: CALENDAR */}
        <div className="grid-item calendar-box-modern">
          <div className="calendar-header-modern">
            <h3>Calendar</h3>
            <div className="calendar-nav">
              <button onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}>‹</button>
              <span className="month-year">{currentMonth.toLocaleString("default", { month: "long", year: "numeric" })}</span>
              <button onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}>›</button>
            </div>
          </div>

          <div className="calendar-grid-modern">
            {["S", "M", "T", "W", "T", "F", "S"].map(d => <span key={d} className="cal-head">{d}</span>)}

            {[...Array(daysInMonth)].map((_, i) => {
              const day = i + 1;
              const isSelected = day === 13; // Hardcoded highlight example from image, or logic

              return (
                <span
                  key={day}
                  className={`cal-day ${isSelected ? "selected" : ""}`}
                >
                  {day}
                </span>
              );
            })}
          </div>
        </div>

        {/* ROW 2 LEFT: TASK PERCENTAGE */}
        <div className="grid-item donut-box">
          <h3>Task Percentage</h3>
          <div className="donut-wrapper">
            <Doughnut
              data={{
                datasets: [{
                  data: [75, 25], // Mock 75% done
                  backgroundColor: ["#10b981", "#e5e7eb"], // Green, Gray
                  cutout: "80%",
                  circumference: 360,
                }]
              }}
              options={{
                plugins: { tooltip: { enabled: false } }
              }}
            />
            <div className="donut-center-text">
              <span className="percent">75%</span>
              <span className="label">DONE</span>
            </div>
          </div>

          <div className="donut-legend">
            <div className="legend-item"><span className="dot green"></span> Completed</div>
            <div className="legend-item"><span className="dot blue"></span> In Progress</div>
            <div className="legend-item"><span className="dot red"></span> Pending</div>
          </div>
        </div>

        {/* ROW 2 RIGHT: WORKING STATUS */}
        <div className="grid-item status-box-modern">
          <h3>Working Status</h3>

          <div className="status-toggle-row">
            <div className="status-indicator">
              <span className={`status-dot ${isActive ? "active-dot" : ""}`}></span>
              <span>Active</span>
            </div>

            <label className="switch">
              <input type="checkbox" checked={isActive} onChange={() => setIsActive(!isActive)} />
              <span className="slider round"></span>
            </label>
          </div>

          <div className="status-indicator idle-row">
            <span className="status-dot idle-dot"></span>
            <span>Idle</span>
            <span className="idle-time">Started 2h ago</span>
          </div>
        </div>

      </div>

    </StudentLayout>
  );
};

export default StudentDashboard;
