
"use client";

import { useEffect, useState } from "react";

export default function Home() {
  // Store all todos
  const [todos, setTodos] = useState([]);

  // Store input text
  const [title, setTitle] = useState("");

  // Store loading and error messages
  const [error, setError] = useState("");

  // Get todos from the database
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

  // Load todos when the page opens
  useEffect(() => {
    fetchTodos();
  }, []);

  // Add a new todo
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
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        throw new Error("Failed to add todo");
      }

      setTitle("");
      setError("");
      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  // Mark a todo as completed or incomplete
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
        throw new Error("Failed to update todo");
      }

      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  // Delete a todo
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
        throw new Error("Failed to delete todo");
      }

      fetchTodos();
    } catch (err) {
      setError(err.message);
    }
  }

  // Display the Todo List
  return (
    <main
      style={{
        maxWidth: "600px",
        margin: "60px auto",
        padding: "20px",
      }}
    >
      <h1>My Todo List</h1>

      {/* Input form */}
      <form onSubmit={addTodo}>
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter a task..."
          style={{
            padding: "12px",
            width: "70%",
          }}
        />

        <button type="submit" style={{ padding: "12px" }}>
          Add
        </button>
      </form>

      {/* Show error messages */}
      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {/* Display all todos */}
      {todos.map((todo) => (
        <div
          key={todo.id}
          style={{
            marginTop: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Checkbox and task title */}
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo)}
            />

            <span
              style={{
                textDecoration: todo.completed
                  ? "line-through"
                  : "none",
              }}
            >
              {todo.title}
            </span>
          </label>

          {/* Delete button */}
          <button onClick={() => deleteTodo(todo.id)}>
            Delete
          </button>
        </div>
      ))}
    </main>
  );
}
