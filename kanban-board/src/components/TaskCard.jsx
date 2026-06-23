import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { useBoard } from "../context/BoardContext";

const priorityConfig = {
  high: { label: "High", bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400" },
  medium: { label: "Med", bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" },
  low: { label: "Low", bg: "bg-emerald-500/10", text: "text-emerald-400", dot: "bg-emerald-400" },
};

export default function TaskCard({ task, onEdit }) {
  const { deleteTask } = useBoard();
  const [showActions, setShowActions] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { type: "task", task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  const p = priorityConfig[task.priority] || priorityConfig.medium;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="task-card group relative bg-[#13131f] border border-white/5 rounded-xl p-3.5 cursor-grab active:cursor-grabbing"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      role="article"
      aria-label={task.title}
      {...attributes}
      {...listeners}
    >
      <div
        className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full"
        style={{ backgroundColor: task.color }}
      />

      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-slate-100 leading-snug flex-1">{task.title}</p>
        {showActions && (
          <div className="flex gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => onEdit(task)}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-1 rounded-md hover:bg-white/8 text-slate-500 hover:text-slate-300 transition-colors"
              aria-label="Edit task"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button
              onClick={() => deleteTask(task.id)}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-1 rounded-md hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
              aria-label="Delete task"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {task.description && (
        <p className="text-xs text-slate-500 mb-3 leading-relaxed line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between">
        <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full font-medium ${p.bg} ${p.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${p.dot}`} />
          {p.label}
        </span>
        <span
          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold text-white"
          style={{ backgroundColor: task.color + "33", color: task.color }}
        >
          {task.assignee?.slice(0, 2)}
        </span>
      </div>
    </div>
  );
}
