
"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [subtaskTitles, setSubtaskTitles] = useState({});
  const [error, setError] = useState("");

  async function fetchTodos() {
    try {
      const response = await fetch("/api/todos");

      if (!response.ok) {
        throw new Error("Failed to load todos");
      }

      const data = await response.json();
      setTodos(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  // Add a main task
  async function addTodo(event) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Please enter a task");
      return;
    }

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      setTitle("");
      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  // Add a subtask
  async function addSubtask(event, parentId) {
    event.preventDefault();

    const subtaskTitle = subtaskTitles[parentId] || "";

    if (!subtaskTitle.trim()) {
      setError("Please enter a subtask");
      return;
    }

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: subtaskTitle,
          parentId: parentId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add subtask");
      }

      setSubtaskTitles({
        ...subtaskTitles,
        [parentId]: "",
      });

      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  // Mark task or subtask as completed
  async function toggleTodo(todo) {
    try {
      const response = await fetch("/api/todos", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: todo.id,
          completed: !todo.completed,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  // Delete task or subtask
  async function deleteTodo(id) {
    try {
      const response = await fetch("/api/todos", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main style={{
      maxWidth: "600px",
      margin: "60px auto",
      padding: "20px",
    }}>
      <h1>My Todo List</h1>

      {/* Main task form */}
      <form onSubmit={addTodo}>
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter a task..."
          style={{ padding: "12px", width: "70%" }}
        />

        <button type="submit" style={{ padding: "12px" }}>
          Add
        </button>
      </form>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {/* Display main tasks */}
      {todos.map((todo) => (
        <div
          key={todo.id}
          style={{ marginTop: "25px" }}
        >
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
            <label style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo)}
              />

              <span style={{
                textDecoration: todo.completed
                  ? "line-through"
                  : "none",
              }}>
                {todo.title}
              </span>
            </label>

            <button onClick={() => deleteTodo(todo.id)}>
              Delete
            </button>
          </div>

          {/* Display subtasks */}
          <div style={{ marginLeft: "30px", marginTop: "12px" }}>
            {(todo.children || []).map((child) => (
              <div
                key={child.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: "10px",
                }}
              >
                <label style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}>
                  <input
                    type="checkbox"
                    checked={child.completed}
                    onChange={() => toggleTodo(child)}
                  />

                  <span style={{
                    textDecoration: child.completed
                      ? "line-through"
                      : "none",
                  }}>
                    {child.title}
                  </span>
                </label>

                <button onClick={() => deleteTodo(child.id)}>
                  Delete
                </button>
              </div>
            ))}

            {/* Add subtask form */}
            <form
              onSubmit={(event) => addSubtask(event, todo.id)}
              style={{ marginTop: "12px" }}
            >
              <input
                type="text"
                placeholder="Enter a subtask..."
                value={subtaskTitles[todo.id] || ""}
                onChange={(event) =>
                  setSubtaskTitles({
                    ...subtaskTitles,
                    [todo.id]: event.target.value,
                  })
                }
                style={{ padding: "8px" }}
              />

              <button type="submit" style={{ padding: "8px" }}>
                Add Subtask
              </button>
            </form>
          </div>
        </div>
      ))}
    </main>
  );
}
