import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [dark, setDark] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchTasks = async () => {
    const res = await axios.get(API_URL);
    setTasks(res.data);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // CREATE
  const addTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    await axios.post(API_URL, {
      title: newTaskTitle,
      deadline: newDeadline,
      description: newDescription,
      is_completed: false,
    });

    setNewTaskTitle("");
    setNewDeadline("");
    setNewDescription("");
    fetchTasks();
  };

  // TOGGLE COMPLETE
  const toggleComplete = async (task) => {
    await axios.put(`${API_URL}/${task.id}`, {
      ...task,
      is_completed: !task.is_completed,
    });
    fetchTasks();
  };

  // DELETE
  const deleteTask = async (id) => {
    if (!window.confirm("Hapus tugas?")) return;
    await axios.delete(`${API_URL}/${id}`);
    setSelectedTask(null);
    fetchTasks();
  };

  // SAVE EDIT
  const saveEdit = async (task) => {
    await axios.put(`${API_URL}/${task.id}`, {
      ...task,
      title: editText,
      deadline: editDeadline,
      description: editDesc,
    });

    setEditingId(null);
    setSelectedTask(null);
    fetchTasks();
  };

  // FILTERING
  const filtered = tasks.filter((t) => {
    const match = t.title.toLowerCase().includes(search.toLowerCase());
    if (filter === "done") return t.is_completed && match;
    if (filter === "todo") return !t.is_completed && match;
    return match;
  });

  // Check deadline status
  const isOverdue = (deadline) => {
    if (!deadline) return false;
    return new Date(deadline) < new Date();
  };

  return (
    <div
      style={{
        background: dark ? "#222" : "#f5f5f5",
        color: dark ? "white" : "black",
        minHeight: "100vh",
        padding: "30px",
      }}
    >
      <button
        onClick={() => setDark(!dark)}
        style={{
          padding: "10px 20px",
          marginBottom: "20px",
          background: dark ? "white" : "#222",
          color: dark ? "#222" : "white",
          border: "none",
          borderRadius: 5,
          cursor: "pointer",
        }}
      >
        {dark ? "Light Mode" : "Dark Mode"}
      </button>

      <h1 style={{ textAlign: "center" }}>📌 Manajemen Tugas</h1>

      {/* ADD TASK */}
      <form
        onSubmit={addTask}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          maxWidth: 350,
          margin: "0 auto",
        }}
      >
        <input
          placeholder="Judul tugas..."
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          style={{ padding: 10, borderRadius: 5, border: "1px solid #ccc" }}
        />

        <input
          type="date"
          value={newDeadline}
          onChange={(e) => setNewDeadline(e.target.value)}
          style={{ padding: 10, borderRadius: 5, border: "1px solid #ccc" }}
        />

        <textarea
          placeholder="Deskripsi..."
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          style={{ padding: 10, borderRadius: 5, border: "1px solid #ccc" }}
        />

        <button
          type="submit"
          style={{
            padding: "10px",
            background: "green",
            color: "white",
            border: "none",
            borderRadius: 5,
            cursor: "pointer",
          }}
        >
          Tambah Tugas
        </button>
      </form>

      {/* SEARCH + FILTER */}
      <div
        style={{
          marginTop: 20,
          display: "flex",
          gap: 10,
          justifyContent: "center",
        }}
      >
        <input
          placeholder="Cari..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: 10, borderRadius: 5, border: "1px solid #ccc" }}
        />
        <select
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: 10, borderRadius: 5 }}
        >
          <option value="all">Semua</option>
          <option value="done">Selesai</option>
          <option value="todo">Belum</option>
        </select>
      </div>

      {/* LIST */}
      <div style={{ marginTop: 30, maxWidth: 600, marginInline: "auto" }}>
        {filtered.map((task) => (
          <div
            key={task.id}
            onClick={() => setSelectedTask(task)}
            style={{
              padding: 15,
              background: task.is_completed
                ? "#c8f7c5"
                : isOverdue(task.deadline)
                ? "#ffb3b3"
                : "#fff",
              marginBottom: 10,
              border: "1px solid #ccc",
              borderRadius: 5,
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{task.title}</strong>
              <input
                type="checkbox"
                checked={task.is_completed}
                onChange={(e) => {
                  e.stopPropagation();
                  toggleComplete(task);
                }}
              />
            </div>

            <small>
              Deadline:{" "}
              {task.deadline ? (
                <span
                  style={{
                    color: isOverdue(task.deadline) ? "red" : "",
                  }}
                >
                  {task.deadline}
                </span>
              ) : (
                "Tidak ada"
              )}
            </small>

            <p style={{ fontSize: 13, opacity: 0.7, marginTop: 5 }}>
              {task.description?.slice(0, 40)}...
            </p>
          </div>
        ))}
      </div>

      {/* DETAIL VIEW */}
      {selectedTask && (
        <div
          style={{
            position: "fixed",
            right: 20,
            top: 20,
            width: 300,
            background: "#fff",
            color: "black",
            padding: 20,
            borderRadius: 8,
            boxShadow: "0 0 10px rgba(0,0,0,0.3)",
          }}
        >
          <h3>Detail Tugas</h3>
          <p><strong>Judul:</strong> {selectedTask.title}</p>
          <p>
            <strong>Status:</strong>{" "}
            {selectedTask.is_completed ? "Selesai" : "Belum Selesai"}
          </p>
          <p>
            <strong>Deadline:</strong>{" "}
            {selectedTask.deadline ?? "Tidak ada"}
          </p>
          <p>
            <strong>Deskripsi:</strong><br />
            {selectedTask.description || "-"}
          </p>

          <button
            onClick={() => deleteTask(selectedTask.id)}
            style={{
              padding: "8px 15px",
              background: "red",
              color: "white",
              border: "none",
              borderRadius: 5,
              cursor: "pointer",
              marginRight: 10,
            }}
          >
            Hapus
          </button>

          <button
            onClick={() => {
              setEditingId(selectedTask.id);
              setEditText(selectedTask.title);
              setEditDeadline(selectedTask.deadline);
              setEditDesc(selectedTask.description);
            }}
            style={{
              padding: "8px 15px",
              background: "orange",
              color: "white",
              border: "none",
              borderRadius: 5,
              cursor: "pointer",
            }}
          >
            Edit
          </button>

          {editingId && editingId === selectedTask.id && (
            <div style={{ marginTop: 15 }}>
              <input
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                style={{
                  padding: 8,
                  width: "100%",
                  marginBottom: 10,
                  borderRadius: 5,
                  border: "1px solid #aaa",
                }}
              />

              <input
                type="date"
                value={editDeadline}
                onChange={(e) => setEditDeadline(e.target.value)}
                style={{
                  padding: 8,
                  width: "100%",
                  marginBottom: 10,
                  borderRadius: 5,
                  border: "1px solid #aaa",
                }}
              />

              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                style={{
                  padding: 8,
                  width: "100%",
                  borderRadius: 5,
                  border: "1px solid #aaa",
                }}
              />

              <button
                onClick={() => saveEdit(selectedTask)}
                style={{
                  padding: "10px",
                  background: "green",
                  color: "white",
                  width: "100%",
                  marginTop: 10,
                  cursor: "pointer",
                  border: "none",
                  borderRadius: 5,
                }}
              >
                Simpan Perubahan
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
