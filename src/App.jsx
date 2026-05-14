import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaTrash,
  FaEdit,
  FaCheck,
  FaMoon,
  FaSun,
  FaBell,
  FaClock,
  FaRedo,
  FaFilePdf,
} from "react-icons/fa";

import "./App.css";

const defaultTodos = [
  {
    id: 1,
    text: "Learn React Basics",
    completed: false,
    priority: "High",
    category: "Study",
    dueDate: "2026-05-20",
    notes: "Focus on components, props and state.",
    pdf: null,
  },
  {
    id: 2,
    text: "Build Todo UI",
    completed: true,
    priority: "Medium",
    category: "Work",
    dueDate: "2026-05-22",
    notes: "Create clean responsive layout.",
    pdf: null,
  },
];

function App() {
  const [task, setTask] = useState("");
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : defaultTodos;
  });

  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(true);

  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Personal");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const [sortBy, setSortBy] = useState("newest");
  const [notification, setNotification] = useState("");

  const [pdfFile, setPdfFile] = useState(null);

  const [pomodoro, setPomodoro] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    document.body.className = darkMode ? "dark" : "light";
  }, [darkMode]);

  useEffect(() => {
    let timer;

    if (timerRunning && pomodoro > 0) {
      timer = setInterval(() => {
        setPomodoro((prev) => prev - 1);
      }, 1000);
    }

    if (pomodoro === 0) {
      setTimerRunning(false);
      showNotification("Pomodoro Completed");
    }

    return () => clearInterval(timer);
  }, [timerRunning, pomodoro]);

  const showNotification = (message) => {
    setNotification(message);

    setTimeout(() => {
      setNotification("");
    }, 2500);
  };

  const handlePdfChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setPdfFile({
        name: file.name,
        data: reader.result,
      });
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!task.trim()) return;

    if (editId) {
      setTodos(
        todos.map((todo) =>
          todo.id === editId
            ? {
                ...todo,
                text: task,
                priority,
                category,
                dueDate,
                notes,
                pdf: pdfFile || todo.pdf,
              }
            : todo
        )
      );

      setEditId(null);

      showNotification("Task Updated");
    } else {
      const newTodo = {
        id: Date.now(),
        text: task,
        completed: false,
        priority,
        category,
        dueDate,
        notes,
        pdf: pdfFile,
      };

      setTodos([newTodo, ...todos]);

      showNotification("Task Added");
    }

    setTask("");
    setPriority("Medium");
    setCategory("Personal");
    setDueDate("");
    setNotes("");
    setPdfFile(null);
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));

    showNotification("Task Deleted");
  };

  const completeTodo = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id
          ? { ...todo, completed: !todo.completed }
          : todo
      )
    );
  };

  const editTodo = (todo) => {
    setTask(todo.text);
    setPriority(todo.priority);
    setCategory(todo.category);
    setDueDate(todo.dueDate);
    setNotes(todo.notes);
    setPdfFile(todo.pdf);

    setEditId(todo.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const resetPomodoro = () => {
    setTimerRunning(false);
    setPomodoro(25 * 60);
  };

  const filteredTodos = useMemo(() => {
    let result = todos.filter((todo) => {
      const matchesSearch = todo.text
        .toLowerCase()
        .includes(search.toLowerCase());

      if (filter === "completed") {
        return todo.completed && matchesSearch;
      }

      if (filter === "active") {
        return !todo.completed && matchesSearch;
      }

      if (filter === "high") {
        return todo.priority === "High" && matchesSearch;
      }

      return matchesSearch;
    });

    if (sortBy === "priority") {
      const order = {
        High: 1,
        Medium: 2,
        Low: 3,
      };

      result = [...result].sort(
        (a, b) => order[a.priority] - order[b.priority]
      );
    }

    if (sortBy === "dueDate") {
      result = [...result].sort(
        (a, b) =>
          new Date(a.dueDate || "9999-12-31") -
          new Date(b.dueDate || "9999-12-31")
      );
    }

    if (sortBy === "oldest") {
      result = [...result].sort((a, b) => a.id - b.id);
    }

    if (sortBy === "newest") {
      result = [...result].sort((a, b) => b.id - a.id);
    }

    return result;
  }, [todos, filter, search, sortBy]);

  const total = todos.length;

  const completed = todos.filter(
    (todo) => todo.completed
  ).length;

  const pending = total - completed;

  const highPriority = todos.filter(
    (todo) => todo.priority === "High"
  ).length;

  const progress = total
    ? Math.round((completed / total) * 100)
    : 0;

  const minutes = Math.floor(pomodoro / 60);

  const seconds = pomodoro % 60;

  return (
    <div className="app">
      {notification && (
        <div className="notification">
          <FaBell />
          {notification}
        </div>
      )}

      <div className="todoBox">
        <div className="topBar">
          <h1>Advanced Todo App</h1>

          <button
            className="themeBtn"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>
        </div>

        <div className="analytics">
          <div>Total: {total}</div>

          <div>Completed: {completed}</div>

          <div>Pending: {pending}</div>

          <div>High: {highPriority}</div>
        </div>

        <div className="progressBox">
          <p>Progress: {progress}%</p>

          <div className="progressBar">
            <span
              style={{
                width: `${progress}%`,
              }}
            ></span>
          </div>
        </div>

        <div className="pomodoro">
          <FaClock />

          <span>
            {String(minutes).padStart(2, "0")}:
            {String(seconds).padStart(2, "0")}
          </span>

          <button
            onClick={() =>
              setTimerRunning(!timerRunning)
            }
          >
            {timerRunning ? "Pause" : "Start"}
          </button>

          <button onClick={resetPomodoro}>
            <FaRedo />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="todoForm"
        >
          <input
            type="text"
            placeholder="Enter your task..."
            value={task}
            onChange={(e) =>
              setTask(e.target.value)
            }
          />

          <select
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value)
            }
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
          >
            <option>Personal</option>
            <option>Work</option>
            <option>Study</option>
            <option>Fitness</option>
            <option>Business</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) =>
              setDueDate(e.target.value)
            }
          />

          <textarea
            placeholder="Add notes..."
            value={notes}
            onChange={(e) =>
              setNotes(e.target.value)
            }
          ></textarea>

          <div className="pdfUploadBox">
            <label>
              <FaFilePdf />

              {pdfFile
                ? pdfFile.name
                : "Upload PDF"}

              <input
                type="file"
                accept=".pdf"
                onChange={handlePdfChange}
              />
            </label>
          </div>

          <button type="submit">
            {editId ? "Update Task" : "Add Task"}
          </button>
        </form>

        <div className="controls">
          <input
            type="text"
            placeholder="Search task..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value)
            }
          >
            <option value="newest">
              Newest First
            </option>

            <option value="oldest">
              Oldest First
            </option>

            <option value="priority">
              Priority
            </option>

            <option value="dueDate">
              Due Date
            </option>
          </select>

          <div className="filters">
            <button
              type="button"
              onClick={() => setFilter("all")}
            >
              All
            </button>

            <button
              type="button"
              onClick={() => setFilter("active")}
            >
              Active
            </button>

            <button
              type="button"
              onClick={() =>
                setFilter("completed")
              }
            >
              Completed
            </button>

            <button
              type="button"
              onClick={() => setFilter("high")}
            >
              High Priority
            </button>
          </div>
        </div>

        <div className="todoList">
          <AnimatePresence>
            {filteredTodos.length === 0 ? (
              <p className="empty">
                No Tasks Found
              </p>
            ) : (
              filteredTodos.map((todo) => (
                <motion.div
                  key={todo.id}
                  className={`todoItem ${
                    todo.completed
                      ? "completed"
                      : ""
                  }`}
                  initial={{
                    opacity: 0,
                    y: 20,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: -50,
                  }}
                >
                  <div className="todoContent">
                    <h3>{todo.text}</h3>

                    <div className="meta">
                      <span
                        className={`priority ${todo.priority}`}
                      >
                        {todo.priority}
                      </span>

                      <span>
                        {todo.category}
                      </span>

                      {todo.dueDate && (
                        <span>
                          Due: {todo.dueDate}
                        </span>
                      )}
                    </div>

                    {todo.notes && (
                      <p className="notes">
                        {todo.notes}
                      </p>
                    )}

                    {todo.pdf && (
                      <a
                        className="pdfDownload"
                        href={todo.pdf.data}
                        download={todo.pdf.name}
                      >
                        <FaFilePdf />
                        Download PDF
                      </a>
                    )}
                  </div>

                  <div className="actions">
                    <button
                      className="complete"
                      onClick={() =>
                        completeTodo(todo.id)
                      }
                    >
                      <FaCheck />
                    </button>

                    <button
                      className="edit"
                      onClick={() =>
                        editTodo(todo)
                      }
                    >
                      <FaEdit />
                    </button>

                    <button
                      className="delete"
                      onClick={() =>
                        deleteTodo(todo.id)
                      }
                    >
                      <FaTrash />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default App;