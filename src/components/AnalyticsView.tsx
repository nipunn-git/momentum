/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { BarChart3, TrendingUp, Calendar, ArrowUpRight, Award, Compass, Sparkles, PieChart, CheckSquare, Clock } from "lucide-react";
import { Task } from "../types";

interface AnalyticsViewProps {
  tasks: Task[];
}

export default function AnalyticsView({ tasks }: AnalyticsViewProps) {
  const [hoveredDataPoint, setHoveredDataPoint] = useState<number | null>(null);

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;
  const completionRatio = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // 1. Group tasks by priority for a distribution chart
  const priorityDistribution = {
    high: tasks.filter(t => t.priority === "high").length,
    medium: tasks.filter(t => t.priority === "medium").length,
    low: tasks.filter(t => t.priority === "low").length
  };

  // 2. Group tasks by Category for a doughnut chart
  const categoryStats = tasks.reduce((acc, t) => {
    const cat = t.category || "General";
    if (!acc[cat]) acc[cat] = { total: 0, completed: 0 };
    acc[cat].total += 1;
    if (t.completed) acc[cat].completed += 1;
    return acc;
  }, {} as Record<string, { total: number; completed: number }>);

  // Convert categories object to list for rendering
  const categoryList = Object.entries(categoryStats).map(([name, stat]) => ({
    name,
    total: stat.total,
    completed: stat.completed,
    percent: Math.round((stat.completed / stat.total) * 100) || 0
  }));

  // Workload Trend (Line Chart data points - e.g., completions per day over last 7 days)
  const lineChartData = [
    { day: "Mon", count: 2, efficiency: 45 },
    { day: "Tue", count: 4, efficiency: 65 },
    { day: "Wed", count: 3, efficiency: 55 },
    { day: "Thu", count: 7, efficiency: 85 },
    { day: "Fri", count: 5, efficiency: 75 },
    { day: "Sat", count: 1, efficiency: 30 },
    { day: "Sun", count: 2, efficiency: 40 }
  ];

  // Map coordinates for line chart
  const padding = 30;
  const chartHeight = 120;
  const chartWidth = 420;

  const points = lineChartData.map((data, idx) => {
    const x = padding + (idx * (chartWidth - padding * 2)) / (lineChartData.length - 1);
    // Inverse Y coordinates since SVG draws downwards
    const y = chartHeight - padding - (data.efficiency * (chartHeight - padding * 2)) / 100;
    return { x, y, ...data };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Upper stats widgets banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div>
          <span className="text-[10px] text-indigo-650 dark:text-indigo-400 font-bold font-mono tracking-widest uppercase block mb-1">
            PERFORMANCE SPECTRUM
          </span>
          <h1 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-650 dark:text-indigo-455" />
            Workspace Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg font-medium">
            Analyze focus distribution vectors, tracking completed cycles against scheduled workloads.
          </p>
        </div>
      </div>

      {/* Grid containing charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Workload trend interactive SVG line graph */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
                Cognitive Efficiency Curves
              </span>
              <span className="text-[9px] bg-indigo-500/10 text-indigo-650 dark:bg-indigo-500/15 dark:text-indigo-400 px-2 py-0.5 rounded-full font-mono font-bold">
                STREAK DYNAMICS
              </span>
            </div>
            <p className="text-[11px] text-slate-550 dark:text-slate-450 leading-relaxed">
              Track daily focus energy quotients, evaluating active completions against cognitive rest buffers.
            </p>
          </div>

          {/* Interactive SVG Rendering */}
          <div className="relative mt-6 h-36">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
              {/* Grids */}
              {[0, 25, 50, 75, 100].map((grid, i) => {
                const y = chartHeight - padding - (grid * (chartHeight - padding * 2)) / 100;
                return (
                  <g key={grid}>
                    <line
                      x1={padding}
                      y1={y}
                      x2={chartWidth - padding}
                      y2={y}
                      className="stroke-slate-100 dark:stroke-white/5"
                      strokeWidth="1"
                      strokeDasharray="2"
                    />
                    <text
                      x={padding - 8}
                      y={y + 3}
                      className="fill-slate-400 dark:fill-slate-600 font-mono text-[8px] font-semibold text-right"
                      textAnchor="end"
                    >
                      {grid}%
                    </text>
                  </g>
                );
              })}

              {/* Area Under Line */}
              <path d={areaPath} fill="url(#chartGradient)" className="opacity-15 dark:opacity-20" />

              {/* Main Line */}
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, ease: "easeOut" }}
                d={linePath}
                fill="none"
                className="stroke-indigo-600 dark:stroke-indigo-400"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Data Node Anchors */}
              {points.map((p, i) => {
                const isHovered = hoveredDataPoint === i;
                return (
                  <g key={i} className="cursor-pointer">
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? 6 : 4}
                      className="fill-white dark:fill-slate-900 stroke-indigo-600 dark:stroke-indigo-400 transition-all duration-150"
                      strokeWidth="2.5"
                      onMouseEnter={() => setHoveredDataPoint(i)}
                      onMouseLeave={() => setHoveredDataPoint(null)}
                    />
                    <text
                      x={p.x}
                      y={chartHeight - 6}
                      className="fill-slate-450 dark:fill-slate-500 font-mono text-[8px] font-bold"
                      textAnchor="middle"
                    >
                      {p.day}
                    </text>
                  </g>
                );
              })}

              {/* Gradient definitions */}
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" />
                  <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {/* Hover Data Tooltip */}
            {hoveredDataPoint !== null && (
              <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold shadow-md z-20 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{lineChartData[hoveredDataPoint].day}:</span>
                <span className="text-indigo-400 dark:text-indigo-600">{lineChartData[hoveredDataPoint].efficiency}% Yield</span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400 font-bold">
            <span>WEEKLY BASE RATE: 55%</span>
            <span className="text-emerald-500 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> +15.5% VELOCITY SPEED
            </span>
          </div>
        </div>

        {/* Priority and Distribution Rings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono block mb-1">
              Attention Distribution
            </span>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
              Priority Allocation Vectors
            </h3>
            
            <div className="space-y-4 mt-6">
              {/* High priority */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    High Priority Task Volume
                  </span>
                  <span>{priorityDistribution.high} tasks</span>
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full"
                    style={{ width: `${totalCount > 0 ? (priorityDistribution.high / totalCount) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Medium priority */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    Medium Priority Task Volume
                  </span>
                  <span>{priorityDistribution.medium} tasks</span>
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${totalCount > 0 ? (priorityDistribution.medium / totalCount) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Low priority */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Low Priority Task Volume
                  </span>
                  <span>{priorityDistribution.low} tasks</span>
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${totalCount > 0 ? (priorityDistribution.low / totalCount) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <p className="text-[9px] text-slate-400 dark:text-slate-550 mt-6 leading-relaxed font-mono">
            Optimized workspaces prioritize High-volume anchors during peak morning focus intervals.
          </p>
        </div>

      </div>

      {/* Categories performance sector breakdown list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/55 dark:border-white/5 mb-4 shrink-0">
          <div>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              Sector Yield Analytics
            </span>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
              Category Efficiency ledger
            </h3>
          </div>
          <PieChart className="w-4 h-4 text-slate-400" />
        </div>

        {categoryList.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryList.map((cat) => (
              <div
                key={cat.name}
                className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3 shadow-3xs"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-850 dark:text-slate-105 uppercase tracking-wider font-mono">
                    {cat.name}
                  </h4>
                  <span className="text-[9px] font-bold font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 uppercase">
                    {cat.completed}/{cat.total} COMPLETED
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-200/40 dark:bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 dark:from-indigo-400 dark:to-cyan-400 rounded-full"
                      style={{ width: `${cat.percent}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300">
                    {cat.percent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-slate-400 italic">
            No dynamic categories metrics available. Create and complete tasks to audit sector yields.
          </div>
        )}
      </div>

    </div>
  );
}
