/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { X, Calendar, AlignLeft, CheckCircle, Plus, Trash2, Clock, Tag, AlertTriangle } from "lucide-react";
import { Task } from "../types";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: {
    id?: string;
    title: string;
    description: string;
    deadline: string;
    completed?: boolean;
    priority: "low" | "medium" | "high";
    category: string;
    duration: string;
    subtasks: Array<{ id: string; title: string; completed: boolean }>;
  }) => void;
  task?: Task | null; // If editing
}

const DEFAULT_CATEGORIES = ["work", "personal", "study", "fitness", "other"];
const DURATIONS = ["15m", "30m", "1h", "2h", "4h", "8h"];

export default function TaskModal({ isOpen, onClose, onSave, task }: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  
  // Dynamically load custom categories from localStorage
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [category, setCategory] = useState("work");

  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem("momentum_custom_categories");
      if (saved) {
        const parsed = JSON.parse(saved);
        setCategories(parsed);
        if (task && parsed.includes(task.category?.toLowerCase())) {
          setCategory(task.category.toLowerCase());
        } else if (parsed.length > 0) {
          setCategory(parsed[0]);
        }
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }
    }
  }, [isOpen, task]);

  const [duration, setDuration] = useState("1h");
  const [subtasks, setSubtasks] = useState<Array<{ id: string; title: string; completed: boolean }>>([]);
  const [newSubtaskText, setNewSubtaskText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title || "");
      setDescription(task.description || "");
      setDeadline(task.deadline || new Date().toISOString().split("T")[0]);
      setPriority(task.priority || "medium");
      setCategory(task.category || "Work");
      setDuration(task.duration || "1h");
      setSubtasks(task.subtasks || []);
    } else {
      setTitle("");
      setDescription("");
      setDeadline(new Date().toISOString().split("T")[0]);
      setPriority("medium");
      setCategory("Work");
      setDuration("1h");
      setSubtasks([]);
    }
    setNewSubtaskText("");
    setError("");
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskText.trim()) return;
    const newSub: { id: string; title: string; completed: boolean } = {
      id: "sub-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      title: newSubtaskText.trim(),
      completed: false
    };
    setSubtasks((prev) => [...prev, newSub]);
    setNewSubtaskText("");
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, completed: !sub.completed } : sub))
    );
  };

  const handleDeleteSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((sub) => sub.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please provide a title for the task.");
      return;
    }
    onSave({
      id: task?.id,
      title: title.trim(),
      description: description.trim(),
      deadline,
      completed: task ? task.completed : false,
      priority,
      category,
      duration,
      subtasks
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 transition-opacity duration-300">
      <div 
        id="task-modal-container"
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transform transition-all duration-300 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              {task ? "Configure Task Core" : "Initialize New Task"}
            </h2>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-200/50 dark:hover:bg-white/10 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - Scrollable */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
              Task Title
            </label>
            <input
              id="task-title-input"
              type="text"
              placeholder="e.g., Design High-Fidelity Canvas Flow"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all sm:text-sm"
              autoFocus
            />
            {error && <span className="text-xs text-rose-500 font-semibold mt-1 block">{error}</span>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
              Description
            </label>
            <div className="relative">
              <span className="absolute top-3 left-3 text-slate-400">
                <AlignLeft className="w-4 h-4" />
              </span>
              <textarea
                id="task-desc-input"
                placeholder="Details, outline, or focal points for this effort..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all sm:text-sm resize-none"
              />
            </div>
          </div>

          {/* Grid Layout for Deadline, Priority, Category, Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Deadline */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
                Target Deadline
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Calendar className="w-4 h-4" />
                </span>
                <input
                  id="task-deadline-input"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all sm:text-sm"
                />
              </div>
            </div>

            {/* Estimated Duration */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
                Est. Duration
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Clock className="w-4 h-4" />
                </span>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all sm:text-sm"
                >
                  {DURATIONS.map((d) => (
                    <option key={d} value={d} className="dark:bg-slate-900">
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Priority segment selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
                Core Priority
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["low", "medium", "high"] as const).map((p) => {
                  const isActive = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2 px-1 rounded-xl text-[11px] font-bold uppercase tracking-wider font-mono border transition-all cursor-pointer ${
                        isActive
                          ? p === "high"
                            ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-400 shadow-sm"
                            : p === "medium"
                            ? "bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-400 shadow-sm"
                            : "bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-sm"
                          : "bg-slate-50 dark:bg-slate-955 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
                Sector / Category
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Tag className="w-4 h-4" />
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all sm:text-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="dark:bg-slate-900 uppercase font-mono text-[10px]">
                      {cat.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Subtasks Composer segment */}
          <div className="border-t border-slate-200/50 dark:border-white/10 pt-4">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 font-mono">
              Action Checklist / Subtasks ({subtasks.length})
            </label>

            {/* Add Subtask Input block */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Add subtask details..."
                value={newSubtaskText}
                onChange={(e) => setNewSubtaskText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSubtask(e);
                  }
                }}
                className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Subtasks List renderer */}
            {subtasks.length > 0 ? (
              <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar pr-1">
                {subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleSubtask(sub.id)}
                        className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer shrink-0"
                      >
                        <CheckCircle
                          className={`w-4 h-4 ${
                            sub.completed ? "text-emerald-500 dark:text-emerald-400 fill-emerald-500/10" : ""
                          }`}
                        />
                      </button>
                      <span
                        className={`truncate font-medium ${
                          sub.completed
                            ? "line-through text-slate-400 dark:text-slate-500"
                            : "text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {sub.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(sub.id)}
                      className="p-1 text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">No checklist elements defined for this task yet.</p>
            )}
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/50 dark:border-white/10 shrink-0">
            <button
              id="task-cancel-button"
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="task-save-button"
              type="submit"
              className="px-5 py-2 text-xs font-bold uppercase tracking-wider font-mono bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white rounded-xl shadow-md hover:shadow-indigo-500/20 transition-all cursor-pointer"
            >
              {task ? "Save Configuration" : "Initialize Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
