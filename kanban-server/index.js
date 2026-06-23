const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "https://kanban-dashboard-pro.netlify.app"],
    methods: ["GET", "POST"],
  },
});

let board = {
  columns: [
    { id: "col-1", title: "To Do" },
    { id: "col-2", title: "In Progress" },
    { id: "col-3", title: "In Review" },
    { id: "col-4", title: "Done" },
  ],
  tasks: [
    { id: "task-1", columnId: "col-1", title: "Design login page", description: "Create mockup in Figma", priority: "high", assignee: "FA", color: "#6366f1" },
    { id: "task-2", columnId: "col-1", title: "Set up project repo", description: "Init with Vite + React + Tailwind", priority: "medium", assignee: "FA", color: "#8b5cf6" },
    { id: "task-3", columnId: "col-2", title: "Build auth flow", description: "JWT login and protected routes", priority: "high", assignee: "FA", color: "#06b6d4" },
    { id: "task-4", columnId: "col-2", title: "API integration", description: "Connect REST endpoints with Axios", priority: "medium", assignee: "FA", color: "#10b981" },
    { id: "task-5", columnId: "col-3", title: "RBAC middleware", description: "Role-based access control logic", priority: "low", assignee: "FA", color: "#f59e0b" },
    { id: "task-6", columnId: "col-4", title: "Project scaffolding", description: "Folder structure and config done", priority: "low", assignee: "FA", color: "#ef4444" },
  ],
};

io.on("connection", (socket) => {
  socket.emit("board:init", board);

  socket.on("task:move", ({ taskId, toColumnId, newIndex }) => {
    const task = board.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.columnId = toColumnId;
    const others = board.tasks.filter((t) => t.id !== taskId);
    const inCol = others.filter((t) => t.columnId === toColumnId);
    const outside = others.filter((t) => t.columnId !== toColumnId);
    inCol.splice(newIndex, 0, task);
    board.tasks = [...outside, ...inCol];
    socket.broadcast.emit("task:moved", { taskId, toColumnId, tasks: board.tasks });
  });

  socket.on("task:create", ({ columnId, title, description, priority, color }) => {
    const task = {
      id: uuidv4(),
      columnId,
      title,
      description: description || "",
      priority: priority || "medium",
      assignee: "FA",
      color: color || "#6366f1",
    };
    board.tasks.push(task);
    io.emit("task:created", task);
  });

  socket.on("task:update", ({ taskId, title, description, priority, color }) => {
    const task = board.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.title = title;
    task.description = description;
    task.priority = priority;
    task.color = color;
    io.emit("task:updated", task);
  });

  socket.on("task:delete", ({ taskId }) => {
    board.tasks = board.tasks.filter((t) => t.id !== taskId);
    io.emit("task:deleted", { taskId });
  });

  socket.on("column:create", ({ title }) => {
    const column = { id: uuidv4(), title };
    board.columns.push(column);
    io.emit("column:created", column);
  });

  socket.on("column:delete", ({ columnId }) => {
    board.columns = board.columns.filter((c) => c.id !== columnId);
    board.tasks = board.tasks.filter((t) => t.columnId !== columnId);
    io.emit("column:deleted", { columnId });
  });
});

server.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});
