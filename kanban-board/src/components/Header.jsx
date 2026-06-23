import { useState } from "react";
import { useSocket } from "../context/SocketContext";
import { useBoard } from "../context/BoardContext";

export default function Header() {
  const { connected } = useSocket();
  const { board, createColumn } = useBoard();
  const [showColInput, setShowColInput] = useState(false);
  const [colTitle, setColTitle] = useState("");

  function handleAddColumn() {
    if (!colTitle.trim()) return;
    createColumn(colTitle.trim());
    setColTitle("");
    setShowColInput(false);
  }

  const totalTasks = board.tasks.length;
  const doneTasks = board.tasks.filter(
    (t) => board.columns.find((c) => c.id === t.columnId)?.title === "Done"
  ).length;

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-100 leading-none">Kanban</h1>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">{doneTasks}/{totalTasks} done</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-emerald-400" : "bg-red-400"}`} />
          <span className="text-xs text-slate-500 font-mono">{connected ? "live" : "offline"}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {showColInput ? (
          <div className="flex items-center gap-2">
            <input
              autoFocus
              value={colTitle}
              onChange={(e) => setColTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddColumn();
                if (e.key === "Escape") setShowColInput(false);
              }}
              placeholder="Column name"
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-100 placeholder-slate-600 outline-none focus:border-indigo-500/50 w-36 transition-all"
            />
            <button
              onClick={handleAddColumn}
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-all"
            >
              Add
            </button>
            <button
              onClick={() => setShowColInput(false)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 transition-all"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowColInput(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 bg-white/5 hover:bg-white/8 border border-white/5 hover:border-white/10 transition-all"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add column
          </button>
        )}
      </div>
    </header>
  );
}
