import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useState } from "react";
import { useBoard } from "../context/BoardContext";
import Column from "./Column";
import TaskCard from "./TaskCard";

export default function Board() {
  const { board, moveTask } = useBoard();
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function onDragStart({ active }) {
    const task = board.tasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
  }

  function onDragEnd({ active, over }) {
    setActiveTask(null);
    if (!over) return;

    const taskId = active.id;
    const overId = over.id;

    const overTask = board.tasks.find((t) => t.id === overId);
    const overColumn = board.columns.find((c) => c.id === overId);

    let toColumnId;
    let newIndex;

    if (overTask) {
      toColumnId = overTask.columnId;
      const colTasks = board.tasks.filter((t) => t.columnId === toColumnId);
      newIndex = colTasks.findIndex((t) => t.id === overId);
    } else if (overColumn) {
      toColumnId = overColumn.id;
      newIndex = board.tasks.filter((t) => t.columnId === toColumnId).length;
    } else {
      return;
    }

    moveTask(taskId, toColumnId, newIndex);
  }

  function onDragOver({ active, over }) {
    if (!over) return;
    const taskId = active.id;
    const overId = over.id;

    if (taskId === overId) return;

    const activeTask = board.tasks.find((t) => t.id === taskId);
    const overTask = board.tasks.find((t) => t.id === overId);

    if (!activeTask) return;
    if (overTask && activeTask.columnId !== overTask.columnId) {
      const colTasks = board.tasks.filter((t) => t.columnId === overTask.columnId);
      const idx = colTasks.findIndex((t) => t.id === overId);
      moveTask(taskId, overTask.columnId, idx);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-4 p-6 overflow-x-auto flex-1 items-start">
        {board.columns.map((col) => {
          const tasks = board.tasks.filter((t) => t.columnId === col.id);
          return <Column key={col.id} column={col} tasks={tasks} />;
        })}

        {board.columns.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-slate-600 text-sm">Add a column to get started</p>
          </div>
        )}
      </div>

      <DragOverlay>
        {activeTask && (
          <div className="rotate-2 scale-105">
            <TaskCard task={activeTask} onEdit={() => {}} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
