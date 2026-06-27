/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Compass, Grid, Bot, Clock, BarChart3, Tag, Award, CheckSquare, History, Settings, Moon, Sun, Plus, Sparkles, X } from "lucide-react";
import { Task } from "../types";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onViewChange: (view: any) => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  darkMode: boolean;
  onThemeToggle: () => void;
  tasks: Task[];
}

export default function CommandPalette({
  isOpen,
  onClose,
  onViewChange,
  onAddTask,
  onEditTask,
  darkMode,
  onThemeToggle,
  tasks
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Focus input when palette opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!isOpen) return;

      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filteredItems.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].action();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedIndex, query, tasks]);

  // Command items definition
  const navigationItems = [
    { label: "Go to Dashboard", icon: Grid, category: "Navigation", action: () => { onViewChange("dashboard"); onClose(); } },
    { label: "Go to My Tasks", icon: CheckSquare, category: "Navigation", action: () => { onViewChange("tasks"); onClose(); } },
    { label: "Go to AI Assistant", icon: Bot, category: "Navigation", action: () => { onViewChange("ai-assistant"); onClose(); } },
    { label: "Go to Focus Mode (Pomodoro)", icon: Clock, category: "Navigation", action: () => { onViewChange("focus"); onClose(); } },
    { label: "Go to Analytics", icon: BarChart3, category: "Navigation", action: () => { onViewChange("analytics"); onClose(); } },
    { label: "Go to Categories", icon: Tag, category: "Navigation", action: () => { onViewChange("categories"); onClose(); } },
    { label: "Go to Goals", icon: Award, category: "Navigation", action: () => { onViewChange("goals"); onClose(); } },
    { label: "Go to Completed Archives", icon: CheckSquare, category: "Navigation", action: () => { onViewChange("completed"); onClose(); } },
    { label: "Go to Recent Activity Feed", icon: History, category: "Navigation", action: () => { onViewChange("activity"); onClose(); } },
    { label: "Go to Settings", icon: Settings, category: "Navigation", action: () => { onViewChange("settings"); onClose(); } }
  ];

  const actionItems = [
    { label: "Create New Task...", icon: Plus, category: "Actions", action: () => { onAddTask(); onClose(); } },
    { label: darkMode ? "Switch to Light Mode" : "Switch to Dark Mode", icon: darkMode ? Sun : Moon, category: "Actions", action: () => { onThemeToggle(); onClose(); } }
  ];

  // Dynamic search through navigation, actions, and active tasks
  const taskItems = tasks
    .filter(t => !t.completed)
    .map(t => ({
      label: `Task: "${t.title}" (${t.priority || "medium"})`,
      icon: CheckSquare,
      category: "Active Tasks",
      action: () => { onEditTask(t); onClose(); }
    }));

  const allItems = [...navigationItems, ...actionItems, ...taskItems];

  const filteredItems = allItems.filter(item =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-slate-950/60">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -8 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          ref={containerRef}
          className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[60vh]"
        >
          {/* Search Header */}
          <div className="flex items-center px-4 border-b border-slate-200/50 dark:border-white/5 bg-slate-550/5 h-14 shrink-0">
            <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 mr-3" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search views, tasks, settings... (ESC to close)"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              className="flex-1 bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none sm:text-sm h-full"
            />
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[9px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-white/5 rounded-md border border-slate-200 dark:border-white/5 select-none uppercase shadow-2xs mr-2">
              ESC
            </kbd>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-150 dark:hover:bg-white/5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Results Area */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 max-h-[45vh] custom-scrollbar">
            {filteredItems.length > 0 ? (
              Object.entries(
                filteredItems.reduce((acc, item) => {
                  if (!acc[item.category]) acc[item.category] = [];
                  acc[item.category].push(item);
                  return acc;
                }, {} as Record<string, typeof filteredItems>)
              ).map(([category, items]) => (
                <div key={category} className="space-y-1">
                  <div className="px-3 py-1 text-[9px] font-extrabold font-mono tracking-widest text-slate-400 dark:text-slate-550 uppercase">
                    {category}
                  </div>
                  {items.map((item) => {
                    // Global index in the filtered flat list
                    const globalIdx = filteredItems.indexOf(item);
                    const isSelected = globalIdx === selectedIndex;
                    const IconComponent = item.icon;

                    return (
                      <div
                        key={item.label}
                        onClick={item.action}
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                          isSelected
                            ? "bg-indigo-600 text-white shadow-sm shadow-indigo-650/15"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100/60 dark:hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <IconComponent className={`w-4 h-4 shrink-0 ${isSelected ? "text-white" : "text-slate-400 dark:text-slate-500"}`} />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {isSelected && (
                          <span className="text-[10px] font-bold font-mono tracking-wider text-indigo-200 uppercase shrink-0">
                            execute ↵
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))
            ) : (
              <div className="py-12 text-center">
                <Search className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  No matching results found
                </p>
                <p className="text-[11px] text-slate-450 mt-1 max-w-xs mx-auto">
                  Double check your query parameters or hit escape to dismiss the command core.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
