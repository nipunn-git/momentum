/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, Grid, CheckSquare, Bot, Clock, BarChart3, Tag, Award, History, Settings, Sun, Moon, LogOut, ChevronLeft, ChevronRight, User, Plus, Search, Sparkles
} from "lucide-react";

interface SidebarProps {
  currentView: string;
  onViewChange: (view: any) => void;
  username: string;
  onLogout: () => void;
  darkMode: boolean;
  onThemeToggle: () => void;
  onQuickAddTask: () => void;
  onOpenCommandPalette: () => void;
}

export default function Sidebar({
  currentView,
  onViewChange,
  username,
  onLogout,
  darkMode,
  onThemeToggle,
  onQuickAddTask,
  onOpenCommandPalette
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Expanded nav items with lucide icons
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Grid },
    { id: "tasks", label: "My Tasks", icon: CheckSquare },
    { id: "ai-assistant", label: "AI Assistant", icon: Bot, isSpecial: true },
    { id: "focus", label: "Focus Mode", icon: Clock },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "categories", label: "Categories", icon: Tag },
    { id: "goals", label: "Goals", icon: Award },
    { id: "completed", label: "Completed", icon: CheckSquare },
    { id: "activity", label: "Activity", icon: History },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  return (
    <motion.div 
      animate={{ width: isCollapsed ? 76 : 240 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="hidden md:flex flex-col justify-between h-full bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 overflow-hidden shrink-0 transition-colors duration-300 z-35 relative"
    >
      <div>
        {/* Top Brand Logo Container */}
        <div className="p-4 py-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0 text-white border border-indigo-500/20">
              <Compass className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="min-w-0"
              >
                <h1 className="text-sm font-extrabold font-display tracking-tight text-slate-900 dark:text-white leading-none">
                  Momentum AI
                </h1>
                <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-mono mt-1 block tracking-wider uppercase font-extrabold">
                  COGNITIVE CORE
                </span>
              </motion.div>
            )}
          </div>

          {!isCollapsed && (
            <button
              onClick={() => setIsCollapsed(true)}
              className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Command Search quick trigger (Cmd/Ctrl + K) */}
        <div className="px-3 mt-4">
          <button
            onClick={onOpenCommandPalette}
            className={`w-full py-2 bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl transition-all flex items-center gap-2.5 cursor-pointer text-[10px] font-mono font-bold ${
              isCollapsed ? "justify-center px-0 h-9" : "px-3"
            }`}
            title="Search core (Ctrl+K)"
          >
            <Search className="w-4 h-4 text-slate-400" />
            {!isCollapsed && (
              <div className="flex-1 flex items-center justify-between min-w-0">
                <span className="truncate">COMMAND PATH</span>
                <kbd className="px-1.5 py-0.5 text-[8px] bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">⌘K</kbd>
              </div>
            )}
          </button>
        </div>

        {/* Navigation list */}
        <nav className="p-3 mt-4 space-y-1 overflow-y-auto max-h-[50vh] no-scrollbar">
          {navItems.map((item) => {
            const isSelected = currentView === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition-all duration-200 border cursor-pointer ${
                  isSelected
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-150 dark:border-indigo-900/50 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 border-transparent"
                } ${isCollapsed ? "justify-center px-0" : ""}`}
                title={item.label}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4.5 h-4.5 shrink-0 ${isSelected ? "text-indigo-600 dark:text-indigo-405" : ""}`} />
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.05 }}
                      className="truncate"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </div>
                {!isCollapsed && item.isSpecial && (
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom profile and controls */}
      <div className="p-3 pb-6 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        
        {/* Quick Add cycle Button */}
        <button
          onClick={onQuickAddTask}
          className={`w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer border border-indigo-500/20 ${
            isCollapsed ? "p-0 h-10 w-10 mx-auto" : ""
          }`}
          title="Initialize New Target Cycle"
        >
          <Plus className="w-4 h-4" />
          {!isCollapsed && <span>LAUNCH CYCLE</span>}
        </button>

        {/* Toggle dark mode button */}
        <button
          onClick={onThemeToggle}
          className={`w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-[10px] font-bold font-mono tracking-wide uppercase text-slate-600 dark:text-slate-300 flex items-center justify-between transition-all cursor-pointer ${
            isCollapsed ? "justify-center px-0 h-10" : "px-3"
          }`}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          <div className="flex items-center gap-2">
            {darkMode ? <Sun className="w-4 h-4 text-amber-500 shrink-0" /> : <Moon className="w-4 h-4 text-slate-500 shrink-0" />}
            {!isCollapsed && <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>}
          </div>
          {!isCollapsed && <span className="text-[9px] text-slate-400">ALT</span>}
        </button>

        {/* Profile Operator Plate */}
        <div className={`p-2 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2 ${
          isCollapsed ? "justify-center" : "justify-between"
        }`}>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-900">
              <User className="w-3.5 h-3.5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="text-[8px] font-mono text-slate-400 dark:text-slate-500 uppercase block leading-none">
                  OPERATOR
                </span>
                <p className="text-xs font-bold text-slate-800 dark:text-white capitalize truncate leading-tight mt-0.5 font-display">
                  {username}
                </p>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <button
              onClick={onLogout}
              className="p-1.5 bg-slate-50 hover:bg-slate-150 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 dark:text-slate-405 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-800 rounded-lg transition-all cursor-pointer"
              title="Disconnect Operator"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick expand trigger for collapsed pane */}
        {isCollapsed && (
          <button
            onClick={() => setIsCollapsed(false)}
            className="w-full flex justify-center py-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
            title="Expand Sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
