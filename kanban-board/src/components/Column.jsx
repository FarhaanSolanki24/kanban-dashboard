import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useState } from "react";
import { useBoard } from "../context/BoardContext";
import TaskCard from "./TaskCard";
import TaskModal from "./TaskModal";

const colColors = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

export default function Column({ column, tasks }) {
  const { createTask, deleteColumn } = useBoard();
  const [editTask, setEditTask] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", columnId: column.id },
  });

  function handleAddTask() {
    setEditTask(null);
    setShowModal(true);
  }

  function handleEditTask(task) {
    setEditTask(task);
    setShowModal(true);
  }

  return (
    <div className="flex flex-col w-72 shrink-0">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-200">{column.title}</span>
          <span className="text-xs font-mono text-slate-500 bg-white/5 px-1.5 py-0.5 rounded-md">
            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1 relative">
          <button
            onClick={handleAddTask}
            className="p-1 rounded-md hover:bg-white/8 text-slate-500 hover:text-slate-300 transition-colors"
            aria-label={`Add task to ${column.title}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
          <button
            onClick={() => setShowMenu((v) => !v)}
            className="p-1 rounded-md hover:bg-white/8 text-slate-500 hover:text-slate-300 transition-colors"
            aria-label="Column options"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
            </svg>
          </button>
          {showMenu && (
            <div className="absolute right-0 top-7 z-50 bg-[#1a1a2e] border border-white/10 rounded-xl p-1 shadow-xl min-w-[140px]">
              <button
                onClick={() => { deleteColumn(column.id); setShowMenu(false); }}
                className="w-full text-left text-xs text-red-400 hover:bg-red-500/10 px-3 py-2 rounded-lg transition-colors"
              >
                Delete column
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`flex flex-col gap-2.5 flex-1 min-h-[120px] p-2.5 rounded-2xl border transition-all duration-150 ${
          isOver
            ? "bg-indigo-500/5 border-indigo-500/25"
            : "bg-white/[0.02] border-white/5"
        }`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={handleEditTask} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-xs text-slate-600 text-center">Drop tasks here</p>
          </div>
        )}

        <button
          onClick={handleAddTask}
          className="w-full mt-1 py-2 text-xs text-slate-600 hover:text-slate-400 hover:bg-white/5 rounded-xl border border-dashed border-white/5 hover:border-white/10 transition-all duration-150"
        >
          + Add task
        </button>
      </div>

      {showModal && (
        <TaskModal
          columnId={column.id}
          task={editTask}
          colColors={colColors}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
