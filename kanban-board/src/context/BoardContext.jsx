import { createContext, useContext, useEffect, useReducer } from "react";
import { useSocket } from "./SocketContext";

const BoardContext = createContext(null);

function boardReducer(state, action) {
  switch (action.type) {
    case "INIT":
      return { ...action.payload };

    case "TASK_MOVED": {
      return { ...state, tasks: action.tasks };
    }

    case "TASK_MOVE_OPTIMISTIC": {
      const { taskId, toColumnId, newIndex } = action;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return state;
      const updatedTask = { ...task, columnId: toColumnId };
      const others = state.tasks.filter((t) => t.id !== taskId);
      const inCol = others.filter((t) => t.columnId === toColumnId);
      const outside = others.filter((t) => t.columnId !== toColumnId);
      inCol.splice(newIndex, 0, updatedTask);
      return { ...state, tasks: [...outside, ...inCol] };
    }

    case "TASK_CREATED":
      return { ...state, tasks: [...state.tasks, action.task] };

    case "TASK_UPDATED":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.task.id ? action.task : t
        ),
      };

    case "TASK_DELETED":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.taskId),
      };

    case "COLUMN_CREATED":
      return { ...state, columns: [...state.columns, action.column] };

    case "COLUMN_DELETED":
      return {
        ...state,
        columns: state.columns.filter((c) => c.id !== action.columnId),
        tasks: state.tasks.filter((t) => t.columnId !== action.columnId),
      };

    default:
      return state;
  }
}

export function BoardProvider({ children }) {
  const { socket } = useSocket();
  const [board, dispatch] = useReducer(boardReducer, { columns: [], tasks: [] });

  useEffect(() => {
    if (!socket) return;

    socket.on("board:init", (data) => dispatch({ type: "INIT", payload: data }));
    socket.on("task:moved", ({ tasks }) => dispatch({ type: "TASK_MOVED", tasks }));
    socket.on("task:created", (task) => dispatch({ type: "TASK_CREATED", task }));
    socket.on("task:updated", (task) => dispatch({ type: "TASK_UPDATED", task }));
    socket.on("task:deleted", ({ taskId }) => dispatch({ type: "TASK_DELETED", taskId }));
    socket.on("column:created", (column) => dispatch({ type: "COLUMN_CREATED", column }));
    socket.on("column:deleted", ({ columnId }) => dispatch({ type: "COLUMN_DELETED", columnId }));

    return () => {
      socket.off("board:init");
      socket.off("task:moved");
      socket.off("task:created");
      socket.off("task:updated");
      socket.off("task:deleted");
      socket.off("column:created");
      socket.off("column:deleted");
    };
  }, [socket]);

  function moveTask(taskId, toColumnId, newIndex) {
    dispatch({ type: "TASK_MOVE_OPTIMISTIC", taskId, toColumnId, newIndex });
    socket?.emit("task:move", { taskId, toColumnId, newIndex });
  }

  function createTask(data) {
    socket?.emit("task:create", data);
  }

  function updateTask(data) {
    socket?.emit("task:update", data);
  }

  function deleteTask(taskId) {
    socket?.emit("task:delete", { taskId });
  }

  function createColumn(title) {
    socket?.emit("column:create", { title });
  }

  function deleteColumn(columnId) {
    socket?.emit("column:delete", { columnId });
  }

  return (
    <BoardContext.Provider value={{ board, moveTask, createTask, updateTask, deleteTask, createColumn, deleteColumn }}>
      {children}
    </BoardContext.Provider>
  );
}

export function useBoard() {
  return useContext(BoardContext);
}
