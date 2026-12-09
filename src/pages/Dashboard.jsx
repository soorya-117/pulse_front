import React, { useEffect, useState } from "react";
import { LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../services/api.js";
import TaskForm from "../components/TaskForm.jsx";

export default function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  async function loadTasks() {
    setError("");
    try {
      const data = await api("/tasks");
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  // Calculate basic task statistics
  let todoCount = 0;
  let doingCount = 0;
  let doneCount = 0;

  for (const task of tasks) {
    if (task.status === "todo") todoCount++;
    else if (task.status === "doing") doingCount++;
    else if (task.status === "done") doneCount++;
  }

  const visibleTasks = tasks.filter((task) => filter === "all" || task.status === filter);

  function handleTaskSaved(savedTask, isEditing) {
    if (isEditing) {
      setTasks(tasks.map((t) => (t._id === savedTask._id ? savedTask : t)));
    } else {
      setTasks([savedTask, ...tasks]);
    }
    setShowForm(false);
    setEditingTask(null);
  }

  async function handleStatusChange(taskId, newStatus) {
    try {
      const data = await api("/tasks/" + taskId, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      setTasks(tasks.map((t) => (t._id === taskId ? data.task : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(taskId) {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api("/tasks/" + taskId, { method: "DELETE" });
      setTasks(tasks.filter((t) => t._id !== taskId));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-container">
      {/* Top Navigation Bar */}
      <header className="navbar">
        <div className="brand">
          pulseworks<span>.</span>
        </div>
        <div className="navbar-right">
          <span className="user-name">{user.name}</span>
          <button className="btn btn-light" onClick={onLogout}>
            <LogOut size={15} /> Log Out
          </button>
        </div>
      </header>

      <main className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>My Tasks</h1>
            <p className="subtitle">Keep track of your work in one simple place.</p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditingTask(null);
              setShowForm(true);
            }}
          >
            <Plus size={16} /> New Task
          </button>
        </div>

        {/* Basic Task Statistics */}
        <div className="stats-grid">
          <div className="stat-card">
            <span>Total Tasks</span>
            <strong>{tasks.length}</strong>
          </div>
          <div className="stat-card">
            <span>To Do</span>
            <strong>{todoCount}</strong>
          </div>
          <div className="stat-card">
            <span>Doing</span>
            <strong>{doingCount}</strong>
          </div>
          <div className="stat-card">
            <span>Done</span>
            <strong>{doneCount}</strong>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="filter-tabs">
          {["all", "todo", "doing", "done"].map((tab) => (
            <button
              key={tab}
              className={`tab ${filter === tab ? "tab-active" : ""}`}
              onClick={() => setFilter(tab)}
            >
              {tab === "all" ? "All" : tab === "todo" ? "To Do" : tab === "doing" ? "Doing" : "Done"}
            </button>
          ))}
        </div>

        {error && <div className="alert">{error}</div>}

        {/* Task List */}
        {loading ? (
          <p className="empty-message">Loading tasks...</p>
        ) : visibleTasks.length === 0 ? (
          <div className="empty-box">
            <p>No tasks to show here.</p>
            {filter === "all" && (
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                Create your first task
              </button>
            )}
          </div>
        ) : (
          <div className="task-grid">
            {visibleTasks.map((task) => (
              <div className="task-card" key={task._id}>
                <div className="task-top">
                  <span className={`badge priority-${task.priority}`}>{task.priority}</span>
                  <span className="due-date">
                    {task.dueDate ? "Due " + new Date(task.dueDate).toLocaleDateString() : "No due date"}
                  </span>
                </div>

                <h3>{task.title}</h3>
                <p className="task-desc">{task.description || "No description provided."}</p>

                <div className="task-actions">
                  <select
                    aria-label="Update task status"
                    value={task.status}
                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  >
                    <option value="todo">To Do</option>
                    <option value="doing">Doing</option>
                    <option value="done">Done</option>
                  </select>

                  <div className="action-buttons">
                    <button
                      className="btn btn-light btn-sm"
                      onClick={() => {
                        setEditingTask(task);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(task._id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <TaskForm
          task={editingTask}
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
          onSaved={handleTaskSaved}
        />
      )}
    </div>
  );
}
