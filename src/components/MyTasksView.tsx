/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, Search, ArrowUpDown, Tag, Calendar, Clock, Edit3, Trash2, CheckCircle, Circle, AlertCircle, Grid, List, Star, Filter, SlidersHorizontal, CheckSquare
} from "lucide-react";
import { Task } from "../types";

interface MyTasksViewProps {
  username: string;
  tasks: Task[];
  onAddTaskClick: () => void;
  onEditTaskClick: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleComplete: (task: Task) => void;
}

export default function MyTasksView({
  username,
  tasks,
  onAddTaskClick,
  onEditTaskClick,
  onDeleteTask,
  onToggleComplete
}: MyTasksViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "active" | "overdue" | "starred" | "completed">("all");
  const [filterPriority, setFilterPriority] = useState<"all" | "high" | "medium" | "low">("all");
  const [filterCategory, setFilterCategory] = useState<"all" | string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<"deadline" | "priority" | "title">("deadline");
  
  // Starred tasks stored client-side in localStorage
  const [starredTaskIds, setStarredTaskIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("momentum_starred_tasks");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("momentum_starred_tasks", JSON.stringify(starredTaskIds));
  }, [starredTaskIds]);

  const toggleStar = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setStarredTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const todayStr = new Date().toISOString().split("T")[0];

  // Derive unique categories from tasks for filter
  const categories = Array.from(new Set(tasks.map(t => t.category).filter(Boolean))) as string[];

  // Filter & Sort tasks
  const filteredTasks = tasks.filter((t) => {
    // 1. Tab filters
    if (filterTab === "active" && t.completed) return false;
    if (filterTab === "completed" && !t.completed) return false;
    if (filterTab === "starred" && !starredTaskIds.includes(t.id)) return false;
    if (filterTab === "overdue" && (t.completed || t.deadline >= todayStr)) return false;

    // 2. Priority Filter
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;

    // 3. Category Filter
    if (filterCategory !== "all" && t.category !== filterCategory) return false;

    // 4. Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q) || false;
      const matchCat = t.category?.toLowerCase().includes(q) || false;
      return matchTitle || matchDesc || matchCat;
    }

    return true;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "deadline") {
      return a.deadline.localeCompare(b.deadline);
    } else if (sortBy === "priority") {
      const weight = { high: 3, medium: 2, low: 1 };
      return weight[b.priority || "medium"] - weight[a.priority || "medium"];
    } else {
      return a.title.localeCompare(b.title);
    }
  });

  const handleSubtaskCheckToggle = async (task: Task, subtaskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!task.subtasks) return;
    const updatedSubtasks = task.subtasks.map(s => 
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    onEditTaskClick({
      ...task,
      subtasks: updatedSubtasks
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div>
          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold font-mono tracking-widest uppercase block mb-1">
            CONTROL CENTER
          </span>
          <h1 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            My Attention Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg font-medium">
            Manage your daily milestones, configure recursive subtasks, focus on active cycles, and star anchors.
          </p>
        </div>

        <button
          onClick={onAddTaskClick}
          className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer border border-indigo-500/20 shrink-0 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Create Task
        </button>
      </div>

      {/* Advanced Filters Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute inset-y-0 left-3 my-auto w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search description, tags, title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Quick controls (Sort, View Mode, Filter Category) */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Category selection */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono font-bold text-slate-450 uppercase">Sector</span>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-2.5 py-1.5 bg-white/40 dark:bg-white/5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-650 dark:text-slate-350 border border-slate-200/50 dark:border-white/10 rounded-xl focus:outline-none"
              >
                <option value="all">ALL</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort controller */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono font-bold text-slate-450 uppercase">Sort</span>
              <button
                onClick={() => setSortBy(prev => prev === "deadline" ? "priority" : prev === "priority" ? "title" : "deadline")}
                className="px-3 py-1.5 bg-white/40 dark:bg-white/5 text-[10px] font-mono font-bold uppercase border border-slate-200/50 dark:border-white/10 rounded-xl text-slate-600 dark:text-slate-350 flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-white/5 transition-all cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                {sortBy === "deadline" ? "Deadline" : sortBy === "priority" ? "Priority" : "Title"}
              </button>
            </div>

            {/* Layout switch */}
            <div className="flex items-center gap-1 bg-slate-100/60 dark:bg-white/5 p-1 rounded-xl border border-slate-200/40 dark:border-white/5">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === "grid" ? "bg-white dark:bg-white/10 text-slate-905 dark:text-white shadow-3xs" : "text-slate-400 hover:text-slate-600"}`}
                title="Grid layout"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === "list" ? "bg-white dark:bg-white/10 text-slate-905 dark:text-white shadow-3xs" : "text-slate-400 hover:text-slate-600"}`}
                title="List layout"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>

        {/* Tab Filters split section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-100 dark:border-white/5 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: "all", label: "All cycles" },
              { id: "active", label: "Active" },
              { id: "overdue", label: "Overdue" },
              { id: "starred", label: "Starred" },
              { id: "completed", label: "Completed" }
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider font-mono transition-all border cursor-pointer ${
                  filterTab === tab.id
                    ? "bg-slate-905 dark:bg-white text-white dark:text-slate-950 border-transparent shadow-xs"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border-transparent hover:bg-white/40 dark:hover:bg-white/5"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 select-none">
            <span className="text-[10px] font-mono text-slate-450 mr-1 uppercase font-bold">Priority filter</span>
            {(["all", "high", "medium", "low"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setFilterPriority(p)}
                className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded border transition-all cursor-pointer ${
                  filterPriority === p
                    ? "bg-indigo-600 text-white border-transparent"
                    : "text-slate-400 border-transparent hover:text-slate-600 dark:hover:text-slate-200"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid or List View */}
      <div className="relative">
        <AnimatePresence mode="popLayout">
          {sortedTasks.length > 0 ? (
            <motion.div 
              layout
              className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "space-y-4"}
            >
              {sortedTasks.map((task) => {
                const isOverdue = !task.completed && task.deadline < todayStr;
                const isDueToday = !task.completed && task.deadline === todayStr;
                const isStarred = starredTaskIds.includes(task.id);

                const sTotal = task.subtasks?.length || 0;
                const sCompleted = task.subtasks?.filter(s => s.completed).length || 0;

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -10 }}
                    transition={{ duration: 0.3 }}
                    key={task.id}
                    onClick={() => onEditTaskClick(task)}
                    className={`p-5 bg-white dark:bg-slate-900 border rounded-2xl flex flex-col justify-between shadow-xs hover:shadow-md group hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 cursor-pointer relative ${
                      task.completed ? "opacity-60 border-slate-200 dark:border-slate-800" : "border-slate-200 dark:border-slate-800 shadow-xs"
                    }`}
                  >
                    <div>
                      {/* Top Action Row (Stars, checkbox, titles) */}
                      <div className="flex items-start gap-3.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleComplete(task);
                          }}
                          className="mt-0.5 text-slate-450 hover:text-indigo-650 dark:hover:text-indigo-400 transition-colors cursor-pointer shrink-0"
                        >
                          {task.completed ? (
                            <CheckCircle className="w-5.5 h-5.5 text-emerald-500 fill-emerald-500/10" />
                          ) : (
                            <Circle className="w-5.5 h-5.5 text-slate-300 dark:text-white/20" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className={`text-sm font-bold tracking-tight text-slate-905 dark:text-white ${
                              task.completed ? "line-through text-slate-400 dark:text-slate-500" : ""
                            }`}>
                              {task.title}
                            </h3>

                            {/* Overdue/Today indicator pill */}
                            {isOverdue && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[9px] font-mono font-bold uppercase tracking-wider shrink-0 border border-rose-500/10">
                                Overdue
                              </span>
                            )}
                            {isDueToday && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[9px] font-mono font-bold uppercase tracking-wider shrink-0 border border-amber-500/10">
                                Today
                              </span>
                            )}
                          </div>

                          {task.description && (
                            <p className="text-xs mt-1.5 text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {task.description}
                            </p>
                          )}
                        </div>

                        {/* Star/Edit/Delete layout */}
                        <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => toggleStar(task.id, e)}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                            title="Toggle star favorite status"
                          >
                            <Star className={`w-4 h-4 ${isStarred ? "text-amber-500 fill-amber-500" : "text-slate-400"}`} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteTask(task.id);
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            title="Purge Task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Subtasks inside visual frame */}
                      {sTotal > 0 && (
                        <div className="mt-3 pl-9 border-l-2 border-slate-100 dark:border-white/5 space-y-1 py-0.5">
                          <div className="flex items-center justify-between text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wide font-mono mb-1.5">
                            <span>Subtasks ({sCompleted}/{sTotal})</span>
                            <span>{Math.round((sCompleted / sTotal) * 100)}%</span>
                          </div>
                          <div className="space-y-1.5">
                            {task.subtasks?.slice(0, 4).map((sub) => (
                              <div 
                                key={sub.id} 
                                className="flex items-center gap-2 cursor-pointer py-0.5"
                                onClick={(e) => handleSubtaskCheckToggle(task, sub.id, e)}
                              >
                                <CheckCircle className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                                  sub.completed 
                                    ? "text-emerald-500 dark:text-emerald-400 fill-emerald-500/5" 
                                    : "text-slate-300 dark:text-white/10"
                                }`} />
                                <span className={`text-[11px] leading-none transition-all ${
                                  sub.completed 
                                    ? "line-through text-slate-400 dark:text-slate-500" 
                                    : "text-slate-700 dark:text-slate-300 font-medium"
                                }`}>
                                  {sub.title}
                                </span>
                              </div>
                            ))}
                            {sTotal > 4 && (
                              <span className="text-[9px] text-indigo-500 dark:text-indigo-400 block font-mono font-bold mt-1 uppercase">
                                + {sTotal - 4} more checklists inside
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom Metadata bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-4 border-t border-slate-200/40 dark:border-white/5 text-[9px] font-mono text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-450" />
                          {task.deadline}
                        </span>

                        {task.duration && (
                          <span className="flex items-center gap-1 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded">
                            <Clock className="w-3 h-3" />
                            {task.duration}
                          </span>
                        )}

                        {task.category && (
                          <span className="flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-450 px-2 py-0.5 rounded border border-indigo-100/10">
                            <Tag className="w-3 h-3" />
                            {task.category}
                          </span>
                        )}
                      </div>

                      <span className={`px-2 py-0.5 rounded-full text-[8px] font-extrabold border ${
                        task.priority === "high" 
                          ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/15" 
                          : task.priority === "medium"
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-450 border-amber-500/15"
                          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border-emerald-500/15"
                      }`}>
                        {task.priority || "medium"}
                      </span>
                    </div>

                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-20 text-center bg-white/20 dark:bg-white/5 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl p-8"
            >
              <AlertCircle className="w-10 h-10 text-slate-350 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-sm font-extrabold text-slate-700 dark:text-slate-300 font-display">
                Clear Space Detected
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                There are no focus targets on this filter level. You can toggle active tabs, reset searches, or craft a new cycle to populate the canvas.
              </p>
              <button
                onClick={onAddTaskClick}
                className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider font-mono shadow-sm transition-all cursor-pointer"
              >
                Create Task
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
