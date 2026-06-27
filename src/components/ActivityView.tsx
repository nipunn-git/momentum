/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { History, Activity, Calendar, Sparkles, Trash2, ShieldAlert, AlertCircle } from "lucide-react";

interface ActivityItem {
  id: string;
  type: string;
  text: string;
  timestamp: string;
  date: string;
}

export default function ActivityView() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("momentum_activity_log");
    if (saved) {
      setActivities(JSON.parse(saved));
    } else {
      // Seed initial starting entries
      const seedData = [
        {
          id: "seed-1",
          type: "system",
          text: "Momentum AI Workspace successfully initialized. Orbits calibrated.",
          timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: new Date().toISOString().split("T")[0]
        },
        {
          id: "seed-2",
          type: "onboarding",
          text: "Configured local browser persistence and linked cognitive attention ledgers.",
          timestamp: new Date(Date.now() - 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: new Date().toISOString().split("T")[0]
        }
      ];
      localStorage.setItem("momentum_activity_log", JSON.stringify(seedData));
      setActivities(seedData);
    }
  }, []);

  const clearLogs = () => {
    if (window.confirm("Are you sure you want to clear your activity logs? This cannot be undone.")) {
      localStorage.removeItem("momentum_activity_log");
      setActivities([]);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div>
          <span className="text-[10px] text-indigo-650 dark:text-indigo-405 font-bold font-mono tracking-widest uppercase block mb-1">
            AUDIT TRAIL
          </span>
          <h1 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-605 dark:text-indigo-400" />
            Recent Activity
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg font-medium">
            Chronological log of workspace executions, focus cycles, sector registrations, and co-pilot strategy advice.
          </p>
        </div>

        {activities.length > 0 && (
          <button
            onClick={clearLogs}
            className="py-2 px-3.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-[10px] font-bold uppercase font-mono rounded-xl border border-slate-200/40 dark:border-white/5 cursor-pointer transition-all shrink-0 self-start sm:self-center flex items-center gap-1.5 shadow-3xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear logs
          </button>
        )}
      </div>

      {/* Timeline List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm relative">
        {activities.length > 0 ? (
          <div className="relative pl-6 border-l-2 border-slate-200/60 dark:border-white/10 space-y-6">
            <AnimatePresence mode="popLayout">
              {activities.map((act, index) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  key={act.id}
                  className="relative space-y-1.5"
                >
                  {/* Timeline bullet dot */}
                  <div className="absolute left-[-31px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400 border-2 border-white dark:border-slate-950" />

                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] font-mono text-slate-450 font-bold uppercase">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {act.date}
                    </span>
                    <span>{act.timestamp}</span>
                  </div>

                  <p className="text-xs text-slate-750 dark:text-slate-250 font-medium">
                    {act.text}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="py-16 text-center">
            <AlertCircle className="w-10 h-10 text-slate-350 dark:text-slate-650 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300 font-display">
              Audit Stream Clear
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
              No historic actions logged in this session yet. Complete focus intervals, create tasks, or speak to your assistant to capture metrics.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
