import React, { useState } from "react";
import { api } from "../services/api.js";

// Modal form used for both creating a new task and editing an existing task
export default function TaskForm({ task, onClose, onSaved }) {
  const isEditing = Boolean(task);
  const initialDate = task && task.dueDate ? task.dueDate.slice(0, 10) : "";

  const [title, setTitle] = useState(task ? task.title : "");
  const [description, setDescription] = useState(task ? task.description || "" : "");
  const [status, setStatus] = useState(task ? task.status : "todo");
  const [priority, setPriority] = useState(task ? task.priority : "medium");
  const [dueDate, setDueDate] = useState(initialDate);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      setError("Title must be between 3 and 120 characters.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        title: trimmedTitle,
        description,
        status,
        priority,
        dueDate: dueDate || null,
      };
      const url = isEditing ? "/tasks/" + task._id : "/tasks";
      const method = isEditing ? "PATCH" : "POST";
      const data = await api(url, { method, body: JSON.stringify(payload) });
      onSaved(data.task, isEditing);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{isEditing ? "Edit Task" : "New Task"}</h2>
          <button type="button" className="btn btn-light" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="alert">{error}</div>}

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Title
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Complete database assignment"
            />
          </label>

          <label className="field">
            Description
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional task details"
            />
          </label>

          <div className="form-row">
            <label className="field">
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="todo">To Do</option>
                <option value="doing">Doing</option>
                <option value="done">Done</option>
              </select>
            </label>

            <label className="field">
              Priority
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>

            <label className="field">
              Due Date
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-light" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : isEditing ? "Update Task" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
