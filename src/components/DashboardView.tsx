/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Calendar, 
  CheckCircle, 
  Circle, 
  Clock, 
  Activity, 
  Sparkles, 
  Search, 
  ArrowUpDown, 
  AlertCircle, 
  ArrowRight,
  TrendingUp,
  Tag,
  Bookmark
} from "lucide-react";
import { Task } from "../types";

interface DashboardViewProps {
  username: string;
  tasks: Task[];
  onAddTaskClick: () => void;
  onEditTaskClick: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleComplete: (task: Task) => void;
}

export default function DashboardView({
  username,
  tasks,
  onAddTaskClick,
  onEditTaskClick,
  onDeleteTask,
  onToggleComplete
}: DashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "today" | "upcoming" | "completed">("all");
  const [filterPriority, setFilterPriority] = useState<"all" | "high" | "medium" | "low">("all");
  const [sortBy, setSortBy] = useState<"deadline" | "priority">("deadline");

  const todayStr = new Date().toISOString().split("T")[0];

  // Group counts
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Overdue count
  const overdueCount = tasks.filter(t => !t.completed && t.deadline < todayStr).length;

  // Completed today count
  const completedTodayCount = tasks.filter(t => t.completed && t.deadline === todayStr).length;

  // Productivity Score Calculation (dynamic, fun, elite metric)
  const computeProductivityScore = () => {
    if (totalCount === 0) return 0;
    // Base score on overall ratio, with bonuses for completing high priority items & today's items
    let score = progressPercent * 0.7;
    const highCompleted = tasks.filter(t => t.completed && t.priority === "high").length;
    const highTotal = tasks.filter(t => t.priority === "high").length;
    
    if (highTotal > 0) {
      score += (highCompleted / highTotal) * 20;
    } else {
      score += 15; // default high priority allotment reward
    }

    if (completedTodayCount > 0) {
      score += Math.min(completedTodayCount * 5, 15);
    }
    
    return Math.min(Math.round(score), 100);
  };

  const productivityScore = computeProductivityScore();

  // Highlight task spotlight (Pick the highest priority active/incomplete task)
  const getSpotlightTask = () => {
    const incompleteTasks = tasks.filter(t => !t.completed);
    const high = incompleteTasks.filter(t => t.priority === "high");
    if (high.length > 0) return high[0];
    const medium = incompleteTasks.filter(t => t.priority === "medium");
    if (medium.length > 0) return medium[0];
    const low = incompleteTasks.filter(t => t.priority === "low");
    if (low.length > 0) return low[0];
    return null;
  };

  const spotlightTask = getSpotlightTask();

  // AI Strategic Advice Generator (Simulating live advisory based on current data)
  const getAIStrategicInsight = () => {
    const incomplete = tasks.filter(t => !t.completed);
    if (incomplete.length === 0) {
      return {
        title: "Absolute Resonance Achieved",
        text: "Your workspace has zero friction. Take this moment to reflect, read a manual or rest. Exceptional focus strategy today.",
        tip: "Momentum multiplier: 1.5x active. Next session will benefit from high mental clarity."
      };
    }
    
    const overdues = incomplete.filter(t => t.deadline < todayStr);
    if (overdues.length > 0) {
      return {
        title: "Urgency Backlog Alert",
        text: `You have ${overdues.length} task(s) overdue. Prioritize "Eat the Frog" method. Disregard low-priority routine work until schedule parity is regained.`,
        tip: "Action recommendation: Tackle these tasks immediately to clear cognitive debt."
      };
    }
    
    const highIncomplete = incomplete.filter(t => t.priority === "high");
    if (highIncomplete.length > 0) {
      return {
        title: "High Impact Focus Target",
        text: `Capitalize on high-yield efforts. "${highIncomplete[0].title}" carries outstanding importance. Group it with your peak energetic hours.`,
        tip: "Focus advice: Block notifications for 45 minutes to execute deep flow cycles."
      };
    }

    return {
      title: "Flow Optimization Steady",
      text: "All targets are aligned with active deadlines. Focus on steady, incremental progression. Category dispersion suggests healthy balance.",
      tip: "Productivity tip: Try taking 5-minute movement sessions between focus intervals."
    };
  };

  const aiInsight = getAIStrategicInsight();

  // Filter & Sort core tasks representation
  const getFilteredAndSortedTasks = () => {
    // 1. Filter by Status Tab
    let list = [...tasks];
    switch (filterTab) {
      case "today":
        list = list.filter((t) => t.deadline === todayStr);
        break;
      case "upcoming":
        list = list.filter((t) => t.deadline > todayStr);
        break;
      case "completed":
        list = list.filter((t) => t.completed);
        break;
      case "all":
      default:
        break;
    }

    // 2. Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.category && t.category.toLowerCase().includes(q))
      );
    }

    // 3. Filter by Priority Dropdown
    if (filterPriority !== "all") {
      list = list.filter((t) => t.priority === filterPriority);
    }

    // 4. Sort
    list.sort((a, b) => {
      if (sortBy === "deadline") {
        return a.deadline.localeCompare(b.deadline);
      } else {
        // priority sorts High -> Medium -> Low
        const weight = { high: 3, medium: 2, low: 1 };
        const wa = weight[a.priority || "medium"];
        const wb = weight[b.priority || "medium"];
        return wb - wa;
      }
    });

    return list;
  };

  const processedTasks = getFilteredAndSortedTasks();

  // Mock data for weekly completion chart representation (stunning custom SVG representation)
  // Let's make a beautiful responsive representation of last 7 days completion velocity
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  // Map days to specific height shares so it looks outstanding
  const getCompletionHeightForDay = (index: number) => {
    const bases = [35, 65, 45, 90, 75, 20, 10]; // gorgeous layout peaks
    // Slight shift based on current task completions to make it react to real action!
    return Math.min(bases[index] + (completedCount * 3), 100);
  };

  // Safe inline toggler of individual subtasks
  const handleSubtaskCheckToggle = async (task: Task, subtaskId: string) => {
    if (!task.subtasks) return;
    const updatedSubtasks = task.subtasks.map(s => 
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    // Submit update to parent edit callback
    onEditTaskClick({
      ...task,
      subtasks: updatedSubtasks
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Workspace views content */}

      {/* Greeting Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        id="greeting-panel" 
        className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs"
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-mono text-[10px] font-bold tracking-widest uppercase mb-1.5">
              <Sparkles className="w-4 h-4 animate-pulse text-amber-500" />
              SYSTEM ACTIVE • ORBITS COGNITIVE
            </div>
            <h1 className="text-3xl font-extrabold sm:text-4xl text-slate-900 dark:text-white font-display tracking-tight leading-none">
              Channel Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-400 dark:from-indigo-455 dark:via-indigo-300 dark:to-cyan-400">Attention</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-xl font-medium">
              Hello, <span className="font-bold text-indigo-600 dark:text-indigo-400 tracking-wide">{username}</span>. Your focus ledger maps <span className="font-bold text-slate-800 dark:text-white">{tasks.filter(t => !t.completed).length} incomplete cycles</span> today with a productivity velocity score of <span className="font-bold text-indigo-500 dark:text-cyan-400">{productivityScore}%</span>.
            </p>
          </div>
          <div className="shrink-0">
            <button
              id="add-task-banner-btn"
              onClick={onAddTaskClick}
              className="py-3 px-5 bg-gradient-to-r from-indigo-650 to-indigo-600 hover:from-indigo-700 hover:to-indigo-650 text-white font-semibold text-xs tracking-wide uppercase rounded-xl flex items-center justify-center gap-2.5 shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95 transition-all duration-200 cursor-pointer border border-indigo-500/30"
            >
              <Plus className="w-4 h-4" />
              Initialize Cycle
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats Bento Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Productivity Score Circular Progress Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3.5">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              Attention Quotient
            </span>
            <TrendingUp className="w-4 h-4 text-indigo-500" />
          </div>

          <div className="flex items-center gap-4 my-2">
            {/* SVG Circular Progress Ring */}
            <div className="relative w-16 h-16 shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                {/* Track */}
                <path
                  className="text-slate-150 dark:text-white/5"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                {/* Score Fill */}
                <motion.path
                  initial={{ strokeDasharray: "0, 100" }}
                  animate={{ strokeDasharray: `${productivityScore}, 100` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="text-indigo-605 dark:text-cyan-400"
                  strokeWidth="3.2"
                  strokeDasharray={`${productivityScore}, 100`}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  style={{ filter: "drop-shadow(0 0 2px rgba(99,102,241,0.5))" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold font-display text-slate-800 dark:text-white">
                  {productivityScore}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {productivityScore > 80 ? "Apex Phase" : productivityScore > 50 ? "Healthy Flow" : "Calibration Stage"}
              </p>
              <span className="text-[10px] text-slate-400 dark:text-slate-550 block mt-0.5 font-medium leading-tight">
                Reflects cycle complete ratio and priority weightings.
              </span>
            </div>
          </div>

          <div className="mt-2 text-[10px] text-indigo-600 dark:text-indigo-350 font-mono tracking-wider font-semibold">
            {progressPercent}% GENERAL COMPLETE
          </div>
        </motion.div>

        {/* Counters Summary Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              Pool Dispersion
            </span>
            <span className="text-[9px] bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-400 px-1.5 py-0.5 rounded-md font-mono font-bold">
              ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 my-2.5">
            <div className="p-2 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-center">
              <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase">Today</span>
              <p className="text-base font-bold font-display text-slate-900 dark:text-white mt-0.5">
                {tasks.filter(t => t.deadline === todayStr).length}
              </p>
            </div>
            <div className="p-2 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-center">
              <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase">Pending</span>
              <p className="text-base font-bold font-display text-slate-900 dark:text-white mt-0.5">
                {tasks.filter(t => !t.completed).length}
              </p>
            </div>
            <div className="p-2 py-1.5 bg-rose-500/5 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-950/40 rounded-xl text-center">
              <span className="text-[9px] text-rose-500 dark:text-rose-450 block font-bold uppercase">Overdue</span>
              <p className="text-base font-bold font-display text-rose-600 dark:text-rose-400 mt-0.5">
                {overdueCount}
              </p>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1">
            {completedTodayCount} cycle(s) finished today.
          </p>
        </motion.div>

        {/* Featured High Priority Slot Spotlight Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between col-span-1 md:col-span-2"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              Focus Spotlight
            </span>
            <span className="text-[9px] uppercase tracking-wider font-mono text-indigo-500 font-bold">
              Critical Anchor
            </span>
          </div>

          {spotlightTask ? (
            <div className="my-2.5">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                  {spotlightTask.title}
                </h4>
                <span className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded-full font-extrabold shadow-2xs ${
                  spotlightTask.priority === "high" 
                    ? "bg-rose-500/15 text-rose-605 border border-rose-500/20" 
                    : spotlightTask.priority === "medium"
                    ? "bg-amber-500/15 text-amber-605 border border-amber-500/20"
                    : "bg-emerald-500/15 text-emerald-600 border border-emerald-500/20"
                }`}>
                  {spotlightTask.priority}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-450 mt-1 line-clamp-2 leading-relaxed">
                {spotlightTask.description || "No specific detailed outline mapped for this anchor. Open configurations to enrich."}
              </p>
            </div>
          ) : (
            <div className="my-3 text-center">
              <p className="text-xs text-slate-400 dark:text-slate-500 italic">No pending focal anchors. Your docket is perfectly quiet.</p>
              <button
                onClick={onAddTaskClick}
                className="mt-2 text-[10px] font-mono uppercase text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                Launch new priority <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 dark:border-white/5 text-[9px] font-mono text-slate-400 dark:text-slate-550">
            <span>DURATION: {spotlightTask?.duration || "N/A"}</span>
            <span>DEADLINE: {spotlightTask?.deadline || "N/A"}</span>
          </div>
        </motion.div>

      </div>

      {/* AI Advisory + Weekly Graph Bento Pair */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Completion Progress Graphic */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-1 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-3 shrink-0">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
                Weekly Velocity
              </span>
              <Bookmark className="w-4 h-4 text-slate-400" />
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-450 mb-4 font-medium leading-relaxed">
              Historical focus streak completion profile across relative cycles.
            </p>

            {/* Premium custom CSS bar chart */}
            <div className="h-28 flex items-end justify-between gap-1.5 px-2 pt-2 relative">
              <div className="absolute inset-x-0 bottom-0 h-[1px] bg-slate-200/60 dark:bg-white/10" />
              
              {weekdays.map((day, i) => {
                const heightVal = getCompletionHeightForDay(i);
                return (
                  <div key={day} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                    {/* Tooltip */}
                    <div className="absolute opacity-0 group-hover:opacity-100 bottom-[105%] transition-opacity duration-200 pointer-events-none bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap shadow-md z-20">
                      {Math.round(heightVal * 0.7)}% yield
                    </div>
                    {/* Bar */}
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${heightVal}%` }}
                      transition={{ duration: 0.6, delay: 0.3 + i * 0.05 }}
                      className={`w-full rounded-t-md transition-all duration-300 relative group-hover:brightness-110 cursor-pointer ${
                        i === 3 
                          ? "bg-indigo-600 shadow-none" 
                          : "bg-slate-200 dark:bg-slate-800"
                      }`}
                    />
                    {/* Day label */}
                    <span className="text-[9px] font-mono text-slate-450 dark:text-slate-500 mt-2">
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400 font-medium">
            <span>STREAK: 5 DAYS ACTIVE</span>
            <span className="text-indigo-600 dark:text-cyan-400">TRENDING UPWARDS</span>
          </div>
        </motion.div>

        {/* AI Strategic Advisory Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="lg:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-indigo-100/30 dark:border-indigo-900/15">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Sparkles className="w-4 h-4 animate-spin-slow" />
                </span>
                <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-widest font-mono">
                  Generative Strategy Guide
                </span>
              </div>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                Momentum AI Agent v1.0
              </span>
            </div>

            <div className="my-2">
              <h3 className="text-sm font-bold text-indigo-950 dark:text-indigo-100 flex items-center gap-1.5 font-display">
                {aiInsight.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {aiInsight.text}
              </p>
              
              <div className="mt-3.5 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl">
                <span className="text-[9px] font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wider block font-mono">
                  Operational Recommendation
                </span>
                <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-1 italic font-medium">
                  "{aiInsight.tip}"
                </p>
              </div>
            </div>
          </div>

          <p className="text-[9px] text-slate-400 dark:text-slate-500 font-mono mt-4">
            Insights evaluate priority weights, categories, overdue margins, and relative deadlines.
          </p>
        </motion.div>

      </div>

      {/* SEARCH, SORT, FILTER & MAIN FLOW LEDGER CONTAINER */}
      <div className="pt-4 border-t border-slate-200/50 dark:border-white/10">
        
        {/* Custom Header with Filter Matrix */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
          <h2 className="text-sm font-bold font-mono tracking-wider text-slate-600 dark:text-slate-350 uppercase flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Workspace ledger
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {/* Realtime Search Option */}
            <div className="relative min-w-44 shrink-0">
              <Search className="absolute inset-y-0 left-0 pl-3 flex items-center w-4 h-4 text-slate-400 my-auto pointer-events-none" />
              <input
                type="text"
                placeholder="Search description, priority..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Sort</span>
              <button
                onClick={() => setSortBy(prev => prev === "deadline" ? "priority" : "deadline")}
                className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                title="Toggles between sort by date and priority weightings"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                {sortBy === "deadline" ? "Deadlines" : "Priority"}
              </button>
            </div>

            {/* Priority filter pills */}
            <div className="flex items-center gap-1">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-450 mr-1">Priority</span>
              {(["all", "high", "medium", "low"] as const).map((p) => {
                return (
                  <button
                    key={p}
                    onClick={() => setFilterPriority(p)}
                    className={`px-2 py-1 text-[9px] uppercase font-mono font-bold rounded-md border tracking-wider transition-all cursor-pointer ${
                      filterPriority === p
                        ? "bg-slate-905 dark:bg-white text-white dark:text-slate-950 border-slate-900"
                        : "text-slate-500 hover:text-slate-850 dark:text-slate-400 hover:bg-white border-transparent"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab Filters split section */}
        <div className="flex items-center justify-between border-b border-slate-201/50 dark:border-white/5 pb-2 mb-4 shrink-0">
          <div className="flex gap-2 overflow-x-auto select-none no-scrollbar">
            {(["all", "today", "upcoming", "completed"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider font-mono transition-all border cursor-pointer whitespace-nowrap ${
                  filterTab === tab
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-150 dark:border-indigo-900/50"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border-transparent hover:bg-slate-100 dark:hover:bg-slate-805"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-[10px] text-slate-450 dark:text-slate-500 font-mono tracking-wide">
            SHOWING {processedTasks.length} RESULTS
          </span>
        </div>

        {/* Main tasks list space */}
        <div id="tasks-ledger-stack" className="space-y-4">
          <AnimatePresence mode="popLayout">
            {processedTasks.length > 0 ? (
              processedTasks.map((task) => {
                const isOverdue = !task.completed && task.deadline < todayStr;
                const isDueToday = !task.completed && task.deadline === todayStr;

                // Subtasks state metrics
                const sTotal = task.subtasks?.length || 0;
                const sCompleted = task.subtasks?.filter(s => s.completed).length || 0;

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    key={task.id}
                    className={`p-5 bg-white dark:bg-slate-900 border rounded-2xl flex flex-col gap-3 shadow-xs hover:shadow-md group hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 relative ${
                      task.completed ? "opacity-60 border-slate-200 dark:border-slate-800" : "border-slate-200 dark:border-slate-800 shadow-xs"
                    }`}
                  >
                    {/* Top Row: Title, complete button, edit trigger */}
                    <div className="flex items-start gap-4">
                      {/* Checkbox Complete */}
                      <button
                        onClick={() => onToggleComplete(task)}
                        className="mt-0.5 text-slate-450 hover:text-indigo-650 dark:hover:text-indigo-400 transition-colors cursor-pointer shrink-0"
                      >
                        {task.completed ? (
                          <CheckCircle className="w-5.5 h-5.5 text-emerald-500 fill-emerald-500/10" />
                        ) : (
                          <Circle className="w-5.5 h-5.5 text-slate-300 dark:text-white/20" />
                        )}
                      </button>

                      {/* Title & description description */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className={`text-sm font-bold tracking-tight text-slate-900 dark:text-white ${
                            task.completed ? "line-through text-slate-400 dark:text-slate-500" : ""
                          }`}>
                            {task.title}
                          </h3>

                          {/* Dynamic Overdue & Due Today badges */}
                          {isOverdue && (
                            <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 shrink-0 border border-rose-500/10">
                              <AlertCircle className="w-3 h-3" /> Overdue
                            </span>
                          )}
                          {isDueToday && (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[9px] font-mono font-bold uppercase tracking-wider shrink-0 border border-amber-500/10">
                              Target Today
                            </span>
                          )}
                        </div>

                        {task.description && (
                          <p className={`text-xs mt-1 text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed ${
                            task.completed ? "text-slate-450/70 dark:text-slate-650" : ""
                          }`}>
                            {task.description}
                          </p>
                        )}
                      </div>

                      {/* Operation controllers */}
                      <div className="flex items-center gap-0.5 opacity-40 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEditTaskClick(task)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                          title="Configure Cycles"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                          title="Purge Cycle"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* INLINE SUBTASKS LIST (IF DEFINED) */}
                    {sTotal > 0 && (
                      <div className="mt-1 pl-9 border-l-2 border-slate-100 dark:border-white/5 space-y-1.5 py-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-405 dark:text-slate-500 lowercase tracking-wide font-mono mb-1.5">
                          <span>Checklist Progress ({sCompleted} of {sTotal} complete)</span>
                          <span>{Math.round((sCompleted / sTotal) * 100)}%</span>
                        </div>
                        <div className="space-y-1.5 max-w-lg">
                          {task.subtasks?.map((sub) => (
                            <div 
                              key={sub.id} 
                              className="flex items-center gap-2 group/sub cursor-pointer py-0.5"
                              onClick={() => handleSubtaskCheckToggle(task, sub.id)}
                            >
                              <CheckCircle className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                                sub.completed 
                                  ? "text-emerald-500 dark:text-emerald-400 fill-emerald-500/5" 
                                  : "text-slate-300 dark:text-white/10 group-hover/sub:text-indigo-500"
                              }`} />
                              <span className={`text-[11px] leading-none select-none transition-all ${
                                sub.completed 
                                  ? "line-through text-slate-400 dark:text-slate-500" 
                                  : "text-slate-700 dark:text-slate-300"
                              }`}>
                                {sub.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Bottom Metadata Tags Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/40 dark:border-white/5 pl-9 text-[10px] font-medium text-slate-400 dark:text-slate-500 font-mono">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Target: {task.deadline === todayStr ? "Today" : task.deadline}
                        </span>
                        
                        {task.duration && (
                          <span className="flex items-center gap-1 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded">
                            <Clock className="w-3 h-3" />
                            {task.duration}
                          </span>
                        )}

                        {task.category && (
                          <span className="flex items-center gap-1 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded">
                            <Tag className="w-3 h-3" />
                            {task.category}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Priority Badge */}
                        <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] border ${
                          task.priority === "high" 
                            ? "bg-rose-500/10 text-rose-600 dark:text-rose-450 border-rose-500/15" 
                            : task.priority === "medium"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-450 border-amber-500/15"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border-emerald-500/15"
                        }`}>
                          {task.priority || "medium"}
                        </span>
                      </div>
                    </div>

                  </motion.div>
                );
              })
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-16 text-center bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6"
              >
                <AlertCircle className="w-10 h-10 text-slate-350 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  No cycles found matching criteria
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 max-w-sm mx-auto">
                  Try clearing your search queries, adjusting filter metrics, toggle tags, or draft an active cycle using the banner trigger.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
