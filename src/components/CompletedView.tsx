/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckSquare, ArrowRight, RotateCcw, Trash2, Calendar, Tag, Clock, AlertCircle, Smile } from "lucide-react";
import { Task } from "../types";

interface CompletedViewProps {
  tasks: Task[];
  onToggleComplete: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export default function CompletedView({ tasks, onToggleComplete, onDeleteTask }: CompletedViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const completedTasks = tasks.filter((t) => t.completed);

  const filteredCompleted = completedTasks.filter((t) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.category && t.category.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold font-mono tracking-widest uppercase block mb-1">
            ARCHIVE LEDGER
          </span>
          <h1 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-emerald-500" />
            Completed Archives
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg font-medium">
            Review your finished focus targets, restore items back to your active ledger, or permanently purge them.
          </p>
        </div>
      </div>

      {/* Search and stats bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <input
          type="text"
          placeholder="Search through completed logs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:max-w-xs px-3.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900 dark:text-white"
        />

        <span className="text-[10px] font-mono font-bold text-slate-450 uppercase">
          {filteredCompleted.length} ARCHIVED CYCLES FOUND
        </span>
      </div>

      {/* Grid List space */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredCompleted.length > 0 ? (
            filteredCompleted.map((task) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                key={task.id}
                className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-3xs group hover:bg-slate-50 dark:hover:bg-slate-850 transition-all"
              >
                {/* Title info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-bold tracking-tight text-slate-400 dark:text-slate-500 line-through truncate">
                      {task.title}
                    </h3>

                    {task.category && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        {task.category}
                      </span>
                    )}
                  </div>

                  {task.description && (
                    <p className="text-xs text-slate-400 dark:text-slate-550 mt-1 line-clamp-1">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Restore & Purge controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onToggleComplete(task)}
                    className="px-3 py-1.5 bg-slate-100/60 hover:bg-slate-200/50 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-[10px] font-bold uppercase tracking-wider font-mono rounded-xl border border-slate-200/40 dark:border-white/5 transition-all flex items-center gap-1 cursor-pointer shadow-3xs"
                    title="Restore task to active ledger"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore
                  </button>

                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/5 rounded-xl border border-transparent hover:border-rose-500/10 transition-all cursor-pointer"
                    title="Purge Task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-16 text-center bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6"
            >
              <Smile className="w-10 h-10 text-slate-350 dark:text-slate-650 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Clear Archive Ledger
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
                No finished tasks are stored in this segment. Navigate to My Tasks to execute and complete focus cycles.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
