/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Settings, Sliders, Palette, Trash2, ShieldAlert, Sparkles, AlertTriangle, Moon, Sun } from "lucide-react";

interface SettingsViewProps {
  onLogout: () => void;
  darkMode: boolean;
  onThemeToggle: () => void;
}

export default function SettingsView({ onLogout, darkMode, onThemeToggle }: SettingsViewProps) {
  // Accent colors config stored in localStorage
  const [accent, setAccent] = useState(() => {
    return localStorage.getItem("momentum_theme_accent") || "indigo";
  });

  useEffect(() => {
    localStorage.setItem("momentum_theme_accent", accent);
    // Dispatch a custom event to notify App.tsx immediately
    window.dispatchEvent(new Event("momentum_accent_updated"));
  }, [accent]);

  // Pomodoro timer length defaults
  const [workLength, setWorkLength] = useState(() => {
    return Number(localStorage.getItem("momentum_pomodoro_work") || "25");
  });
  const [shortLength, setShortLength] = useState(() => {
    return Number(localStorage.getItem("momentum_pomodoro_short") || "5");
  });
  const [longLength, setLongLength] = useState(() => {
    return Number(localStorage.getItem("momentum_pomodoro_long") || "15");
  });

  const savePomodoroSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("momentum_pomodoro_work", String(workLength));
    localStorage.setItem("momentum_pomodoro_short", String(shortLength));
    localStorage.setItem("momentum_pomodoro_long", String(longLength));

    // Log complete activity to storage
    const activities = localStorage.getItem("momentum_activity_log");
    const parsed = activities ? JSON.parse(activities) : [];
    const newAct = {
      id: "act-" + Date.now(),
      type: "settings",
      text: `Calibrated custom pomodoro interval times.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split("T")[0]
    };
    localStorage.setItem("momentum_activity_log", JSON.stringify([newAct, ...parsed]));

    alert("Pomodoro settings successfully saved!");
  };

  const wipeAllLocalState = () => {
    if (
      window.confirm(
        "CRITICAL ALERT: This will permanently delete your tasks, logs, custom categories, stars, and configurations, and logout. This cannot be undone! Proceed?"
      )
    ) {
      localStorage.clear();
      onLogout();
    }
  };

  const accents = [
    { id: "indigo", label: "Indigo Wave", color: "bg-indigo-600" },
    { id: "violet", label: "Violet Depth", color: "bg-violet-600" },
    { id: "emerald", label: "Emerald Canopy", color: "bg-emerald-500" },
    { id: "amber", label: "Amber Sun", color: "bg-amber-500" },
    { id: "rose", label: "Rose Petal", color: "bg-rose-500" }
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div>
          <span className="text-[10px] text-indigo-605 dark:text-indigo-400 font-bold font-mono tracking-widest uppercase block mb-1">
            CONTROL ROOM
          </span>
          <h1 className="text-2xl font-black font-display tracking-tight text-slate-905 dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-indigo-650 dark:text-indigo-400" />
            Workspace Settings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg font-medium">
            Customize visual workspace accent schemes, fine-tune focus interval periods, or manage secure data states.
          </p>
        </div>
      </div>

      {/* Main Form Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Visual Theming custom accent card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-5 h-5 text-indigo-500" />
            <div>
              <span className="text-[9px] font-bold font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase block leading-none">
                VISUAL SCHEME
              </span>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                Workspace Accent color
              </h3>
            </div>
          </div>

          <div className="space-y-4 pt-1">
            <div className="grid grid-cols-1 gap-2.5">
              {accents.map((acc) => {
                const isSelected = accent === acc.id;
                return (
                  <button
                    key={acc.id}
                    onClick={() => setAccent(acc.id)}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-indigo-50 dark:bg-slate-950 border-indigo-500 text-indigo-950 dark:text-white"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-3.5 h-3.5 rounded-full ${acc.color}`} />
                      <span className="text-xs font-bold font-mono tracking-wide uppercase">{acc.label}</span>
                    </div>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pomodoro settings custom lengths form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm h-fit">
          <div className="flex items-center gap-2 mb-4">
            <Sliders className="w-5 h-5 text-indigo-500" />
            <div>
              <span className="text-[9px] font-bold font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase block leading-none">
                INTERVAL TUNER
              </span>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                Pomodoro Session Times
              </h3>
            </div>
          </div>

          <form onSubmit={savePomodoroSettings} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-450 uppercase flex justify-between">
                <span>Work session duration</span>
                <span>{workLength} minutes</span>
              </label>
              <input
                type="range"
                min="10"
                max="60"
                step="5"
                value={workLength}
                onChange={(e) => setWorkLength(Number(e.target.value))}
                className="w-full h-1 bg-slate-150 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-450 uppercase flex justify-between">
                <span>Short rest duration</span>
                <span>{shortLength} minutes</span>
              </label>
              <input
                type="range"
                min="2"
                max="20"
                step="1"
                value={shortLength}
                onChange={(e) => setShortLength(Number(e.target.value))}
                className="w-full h-1 bg-slate-150 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-450 uppercase flex justify-between">
                <span>Long rest duration</span>
                <span>{longLength} minutes</span>
              </label>
              <input
                type="range"
                min="5"
                max="45"
                step="5"
                value={longLength}
                onChange={(e) => setLongLength(Number(e.target.value))}
                className="w-full h-1 bg-slate-150 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider font-mono rounded-xl shadow-xs cursor-pointer"
            >
              Apply Intervals
            </button>
          </form>
        </div>

      </div>

      {/* Dangerous/Safe management state card */}
      <div className="bg-red-500/5 dark:bg-rose-950/10 border border-red-500/15 p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-2xl">
            <AlertTriangle className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold uppercase font-mono tracking-wider text-rose-950 dark:text-rose-150">
              Dangerous Core Actions
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 max-w-md leading-relaxed">
              Initiate a permanent purge of all client browser-cached ledger variables. This action cannot be reversed.
            </p>
          </div>
        </div>

        <button
          onClick={wipeAllLocalState}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-extrabold uppercase tracking-wider font-mono rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-rose-600/10"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Purge local system
        </button>
      </div>

    </div>
  );
}
