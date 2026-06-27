/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Tag, Plus, Trash2, Folder, Search, CheckCircle, PieChart, Activity, AlertCircle } from "lucide-react";
import { Task } from "../types";

interface CategoriesViewProps {
  tasks: Task[];
}

export default function CategoriesView({ tasks }: CategoriesViewProps) {
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("momentum_custom_categories");
    return saved ? JSON.parse(saved) : ["work", "personal", "study", "fitness"];
  });

  const [newCatName, setNewCatName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    localStorage.setItem("momentum_custom_categories", JSON.stringify(customCategories));
  }, [customCategories]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = newCatName.trim().toLowerCase();
    if (!formatted) return;
    if (customCategories.includes(formatted)) {
      alert("This category sector already exists.");
      return;
    }
    setCustomCategories((prev) => [...prev, formatted]);
    setNewCatName("");

    // Log complete activity to storage
    const activities = localStorage.getItem("momentum_activity_log");
    const parsed = activities ? JSON.parse(activities) : [];
    const newAct = {
      id: "act-" + Date.now(),
      type: "category",
      text: `Created new workspace category sector "${formatted}".`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split("T")[0]
    };
    localStorage.setItem("momentum_activity_log", JSON.stringify([newAct, ...parsed]));
  };

  const handleDeleteCategory = (catName: string) => {
    setCustomCategories((prev) => prev.filter((c) => c !== catName));
  };

  // Filter categories based on search
  const filteredCategories = customCategories.filter(cat =>
    cat.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div>
          <span className="text-[10px] text-indigo-650 dark:text-indigo-405 font-bold font-mono tracking-widest uppercase block mb-1">
            WORKSPACE GEOMETRY
          </span>
          <h1 className="text-2xl font-black font-display tracking-tight text-slate-905 dark:text-white flex items-center gap-2">
            <Tag className="w-6 h-6 text-indigo-650 dark:text-indigo-400" />
            Categories Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg font-medium">
            Define focus sectors, assign custom labels, and track real-time task allocations across contexts.
          </p>
        </div>
      </div>

      {/* Creation and Search grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Creator panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm h-fit">
          <span className="text-[9px] font-bold font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase">
            CREATION MODULE
          </span>
          <h3 className="text-xs font-bold text-slate-900 dark:text-white mt-1 mb-4">
            Initialize New Sector
          </h3>

          <form onSubmit={handleAddCategory} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-450 uppercase">
                Sector Label / Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. design, marketing..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-bold text-xs uppercase tracking-wider font-mono rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Register Sector
            </button>
          </form>
        </div>

        {/* Sectors listing and search */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200/50 dark:border-white/5 mb-4 shrink-0">
            <div>
              <span className="text-[9px] font-bold font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                ACTIVE SECTOR DIRECTORY
              </span>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                Workspace Segmentations
              </h3>
            </div>

            <div className="relative min-w-44 shrink-0">
              <Search className="absolute inset-y-0 left-2.5 my-auto w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search segments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-[10px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
          </div>

          {filteredCategories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {filteredCategories.map((cat) => {
                  const catTasks = tasks.filter(t => t.category?.toLowerCase() === cat.toLowerCase());
                  const cCompleted = catTasks.filter(t => t.completed).length;
                  const cTotal = catTasks.length;
                  const ratio = cTotal > 0 ? Math.round((cCompleted / cTotal) * 100) : 0;

                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      key={cat}
                      className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl flex flex-col justify-between space-y-3 relative group hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Folder className="w-4 h-4 text-indigo-500 shrink-0" />
                          <h4 className="text-xs font-extrabold uppercase font-mono tracking-wider truncate text-slate-805 dark:text-slate-105">
                            {cat}
                          </h4>
                        </div>

                        {/* Delete button (only show for non-builtins or with safe guards) */}
                        <button
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-slate-100 dark:hover:bg-white/5 transition-all cursor-pointer"
                          title="Unregister Sector"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] font-mono text-slate-450 font-bold">
                          <span>COMPLETED CYCLES</span>
                          <span>{cCompleted}/{cTotal}</span>
                        </div>
                        <div className="h-1 bg-slate-150 dark:bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full"
                            style={{ width: `${ratio}%` }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className="py-12 text-center">
              <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-650 mx-auto mb-2" />
              <p className="text-xs text-slate-400 italic">No segmentations found matching criteria</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
