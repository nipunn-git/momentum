/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { Award, Compass, Star, TrendingUp, Sparkles, AlertCircle, ShieldAlert, CheckCircle2, ChevronRight } from "lucide-react";
import { Task } from "../types";

interface GoalsViewProps {
  tasks: Task[];
}

export default function GoalsView({ tasks }: GoalsViewProps) {
  const totalCompleted = tasks.filter(t => t.completed).length;
  const highCompleted = tasks.filter(t => t.completed && t.priority === "high").length;
  
  // Calculate dynamic statistics
  const goalTargets = [
    {
      id: "g1",
      title: "Momentum Catalyst",
      desc: "Complete 1 active focus task of any priority level.",
      current: totalCompleted,
      target: 1,
      type: "tasks",
      points: 100
    },
    {
      id: "g2",
      title: "Summit Climber",
      desc: "Complete 3 high-priority critical anchor tasks.",
      current: highCompleted,
      target: 3,
      type: "high-priority",
      points: 350
    },
    {
      id: "g3",
      title: "Clear Sky Routine",
      desc: "Maintain a total clean up rate of 5 completed tasks.",
      current: totalCompleted,
      target: 5,
      type: "total",
      points: 500
    },
    {
      id: "g4",
      title: "Hyper-Focus Velocity",
      desc: "Complete 10 total tasks across active workspace sectors.",
      current: totalCompleted,
      target: 10,
      type: "all",
      points: 1000
    }
  ];

  const totalPointsEarned = goalTargets.reduce((sum, g) => {
    return sum + (g.current >= g.target ? g.points : 0);
  }, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div>
          <span className="text-[10px] text-indigo-650 dark:text-indigo-405 font-bold font-mono tracking-widest uppercase block mb-1">
            TROPHY LEDGER
          </span>
          <h1 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-indigo-650 dark:text-indigo-400" />
            Milestones & Goals
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg font-medium">
            Track active operational badges, monitor streak metrics, and audit completed productivity quotients.
          </p>
        </div>

        {/* Level Indicator Badge */}
        <div className="bg-indigo-650 p-0.5 rounded-2xl shadow-md shrink-0">
          <div className="bg-slate-900 dark:bg-slate-950 px-4 py-2 rounded-[14px] text-center">
            <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">XP SCORE</span>
            <span className="text-lg font-extrabold font-display text-white">{totalPointsEarned} pts</span>
          </div>
        </div>
      </div>

      {/* Badges and milestones progression list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goalTargets.map((goal) => {
          const isFinished = goal.current >= goal.target;
          const ratio = Math.min(Math.round((goal.current / goal.target) * 100), 100);

          return (
            <div
              key={goal.id}
              className={`p-5 bg-white dark:bg-slate-900 border rounded-3xl flex flex-col justify-between space-y-4 shadow-sm relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 ${
                isFinished ? "border-indigo-500/20" : "border-slate-200 dark:border-slate-800"
              }`}
            >

              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-2xl shrink-0 ${
                    isFinished 
                      ? "bg-emerald-500/10 text-emerald-500" 
                      : "bg-slate-100 dark:bg-white/5 text-slate-400"
                  }`}>
                    {isFinished ? <CheckCircle2 className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-extrabold uppercase font-mono tracking-wider text-slate-805 dark:text-slate-105">
                      {goal.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-[240px] leading-relaxed">
                      {goal.desc}
                    </p>
                  </div>
                </div>

                <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-xl ${
                  isFinished 
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                    : "bg-slate-100 dark:bg-white/5 text-slate-450"
                }`}>
                  + {goal.points} PTS
                </span>
              </div>

              {/* Progress Slider */}
              <div className="space-y-1.5 pt-2 border-t border-slate-200/40 dark:border-white/5">
                <div className="flex justify-between text-[10px] font-mono text-slate-450 font-bold uppercase">
                  <span>Progress Ratio</span>
                  <span>{goal.current} / {goal.target} ({ratio}%)</span>
                </div>
                <div className="h-2 bg-slate-150 dark:bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isFinished 
                        ? "bg-emerald-500" 
                        : "bg-indigo-600"
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Achievements Info card */}
      <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl">
            <Sparkles className="w-5 h-5 animate-pulse text-amber-500" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold uppercase font-mono tracking-wider text-indigo-950 dark:text-indigo-150">
              Operational Level Cleared
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 max-w-md leading-relaxed">
              Unlock prestigious rewards and calibrate your focus engine daily to expand cognitive capacity limits.
            </p>
          </div>
        </div>

        <button className="px-4 py-2 bg-slate-900 hover:bg-slate-950 dark:bg-white dark:hover:bg-white/90 text-white dark:text-slate-950 text-[10px] font-extrabold uppercase tracking-wider font-mono rounded-xl transition-all flex items-center gap-1 cursor-pointer">
          Audit Badges <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
}
