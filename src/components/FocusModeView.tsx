/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, RotateCcw, SkipForward, Volume2, VolumeX, Sparkles, AlertCircle, CheckCircle, Flame, Moon, Coffee, Brain } from "lucide-react";
import { Task } from "../types";

interface FocusModeViewProps {
  tasks: Task[];
  onCompleteTask: (task: Task) => void;
}

export default function FocusModeView({ tasks, onCompleteTask }: FocusModeViewProps) {
  const [sessionType, setSessionType] = useState<"work" | "short" | "long">("work");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string>("");
  const [ambientSound, setAmbientSound] = useState<"none" | "rain" | "lofi" | "forest">("none");
  const [soundVolume, setSoundVolume] = useState(50);
  const [completedSessions, setCompletedSessions] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Default times
  const TIMES = {
    work: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
  };

  useEffect(() => {
    setTimeLeft(TIMES[sessionType]);
    setIsRunning(false);
  }, [sessionType]);

  // Clock Countdown logic
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, sessionType]);

  const handleSessionComplete = () => {
    setIsRunning(false);
    setCompletedSessions((prev) => prev + 1);
    
    // Log complete activity to storage
    const activities = localStorage.getItem("momentum_activity_log");
    const parsed = activities ? JSON.parse(activities) : [];
    const newAct = {
      id: "act-" + Date.now(),
      type: "focus",
      text: `Successfully completed a 45-minute ${sessionType} focus session.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split("T")[0]
    };
    localStorage.setItem("momentum_activity_log", JSON.stringify([newAct, ...parsed]));

    // Switch session type automatically
    if (sessionType === "work") {
      setSessionType("short");
      alert("Exceptional block complete! Time for a short breathing session.");
    } else {
      setSessionType("work");
      alert("Rest complete! Refocusing your attention space.");
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(TIMES[sessionType]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Circular calculations
  const totalDuration = TIMES[sessionType];
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Active task details
  const activeTask = tasks.find(t => t.id === activeTaskId);
  const incompleteTasks = tasks.filter(t => !t.completed);

  // Automatically select first active task if none selected
  useEffect(() => {
    if (!activeTaskId && incompleteTasks.length > 0) {
      setActiveTaskId(incompleteTasks[0].id);
    }
  }, [incompleteTasks, activeTaskId]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto flex flex-col items-center">
      
      {/* Timer interface content */}

      {/* Mode selectors */}
      <div className="flex gap-2 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs z-10 shrink-0">
        <button
          onClick={() => setSessionType("work")}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
            sessionType === "work" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Brain className="w-4 h-4" />
          Focus Work
        </button>
        <button
          onClick={() => setSessionType("short")}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
            sessionType === "short" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Coffee className="w-4 h-4" />
          Short Break
        </button>
        <button
          onClick={() => setSessionType("long")}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
            sessionType === "long" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Coffee className="w-4 h-4" />
          Long Break
        </button>
      </div>

      {/* Main Glass Circular Timer Card */}
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col items-center relative z-10">

        {/* Circular Countdown Progress Ring */}
        <div className="relative w-60 h-60 flex items-center justify-center my-4 select-none">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
            {/* Background Circle */}
            <circle
              className="text-slate-100 dark:text-white/5"
              strokeWidth="5"
              stroke="currentColor"
              fill="none"
              r={radius}
              cx="100"
              cy="100"
            />
            {/* Countdown Fill */}
            <motion.circle
              className={`${
                sessionType === "work" 
                  ? "text-indigo-600 dark:text-indigo-405" 
                  : "text-emerald-500 dark:text-emerald-400"
              }`}
              strokeWidth="5.5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="none"
              r={radius}
              cx="100"
              cy="100"
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.3, ease: "linear" }}
              style={{ filter: "drop-shadow(0 0 3px rgba(99,102,241,0.3))" }}
            />
          </svg>

          {/* Core Time Display */}
          <div className="absolute flex flex-col items-center">
            <span className="text-[10px] font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase font-bold">
              {isRunning ? "FOCUS ZONE ACTIVE" : "SESSION CALIBRATED"}
            </span>
            <span className="text-4xl font-extrabold font-display text-slate-900 dark:text-white mt-1 select-none">
              {formatTime(timeLeft)}
            </span>
            <span className="text-[9px] font-mono font-bold bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 px-2 py-0.5 rounded-full mt-2.5 uppercase tracking-wide">
              {completedSessions} BLOCKS DONE
            </span>
          </div>
        </div>

        {/* Core Controls */}
        <div className="flex items-center gap-6 mt-4">
          <button
            onClick={resetTimer}
            className="p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white border border-slate-200 dark:border-slate-800 rounded-2xl transition-all cursor-pointer shadow-3xs"
            title="Reset active countdown"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={toggleTimer}
            className={`p-5 rounded-2xl text-white shadow-lg transition-all transform hover:scale-105 active:scale-95 cursor-pointer ${
              isRunning
                ? "bg-slate-900 hover:bg-slate-950 dark:bg-white dark:text-slate-950 dark:hover:bg-white/90"
                : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/15 hover:shadow-indigo-600/35"
            }`}
          >
            {isRunning ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
          </button>

          <button
            onClick={() => handleSessionComplete()}
            className="p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white border border-slate-200 dark:border-slate-800 rounded-2xl transition-all cursor-pointer shadow-3xs"
            title="Skip current stage"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Focal Target & Ambient mixer section */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 z-10 max-w-2xl mt-4">
        
        {/* Focus Target Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[9px] font-bold font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase">
              FOCUS SPOTLIGHT TARGET
            </span>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mt-1 leading-snug">
              Syncing Session Anchor
            </h3>
            
            {incompleteTasks.length > 0 ? (
              <div className="mt-4">
                <select
                  value={activeTaskId}
                  onChange={(e) => setActiveTaskId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 text-xs border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {incompleteTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>

                {activeTask && (
                  <div className="mt-3.5 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                    <p className="text-[11px] font-bold text-slate-905 dark:text-white leading-tight">
                      {activeTask.title}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {activeTask.description || "No description mapped. This anchor will run as standard productivity orbit."}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 italic mt-6">
                All focus targets are fully cleared. Launch a new attention cycle in the dashboard.
              </p>
            )}
          </div>

          {activeTask && (
            <button
              onClick={() => onCompleteTask(activeTask)}
              className="mt-4 w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider font-mono rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Complete Active Anchor
            </button>
          )}
        </div>

        {/* Ambient Sound Simulator Mixer */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
          <span className="text-[9px] font-bold font-mono tracking-widest text-slate-400 dark:text-slate-500 uppercase">
            AMBIENT SOUND MIXER
          </span>
          <h3 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
            Auditory Focus Shield
          </h3>

          {/* Sound Nodes Selection */}
          <div className="grid grid-cols-2 gap-2 mt-4">
            {([
              { id: "none", label: "MUTE FIELD", desc: "Pure quiet" },
              { id: "rain", label: "RAIN FALL", desc: "Stormy white noise" },
              { id: "lofi", label: "LOFI FOCUS", desc: "Ambient beats" },
              { id: "forest", label: "FOREST BIRDS", desc: "Nature nodes" }
            ] as const).map((sound) => {
              const isSelected = ambientSound === sound.id;
              return (
                <button
                  key={sound.id}
                  onClick={() => setAmbientSound(sound.id)}
                  className={`p-2.5 text-left rounded-xl transition-all border cursor-pointer ${
                    isSelected
                      ? "bg-indigo-500/10 border-indigo-500 text-indigo-700 dark:text-indigo-400 shadow-3xs"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                  }`}
                >
                  <p className="text-[10px] font-extrabold uppercase font-mono tracking-wider">{sound.label}</p>
                  <span className="text-[8px] text-slate-400 block leading-none mt-0.5">{sound.desc}</span>
                </button>
              );
            })}
          </div>

          {/* Equalizer Wave simulation & volume bar */}
          {ambientSound !== "none" && (
            <div className="mt-4 pt-3.5 border-t border-slate-200/50 dark:border-white/5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-405">
                  <Volume2 className="w-4 h-4" />
                  <span className="text-[10px] font-mono font-bold">WAVEFORM VOLUME</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">{soundVolume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={soundVolume}
                onChange={(e) => setSoundVolume(Number(e.target.value))}
                className="w-full h-1 bg-slate-150 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />

              {/* Realtime equalizer bars moving */}
              <div className="flex items-end justify-center gap-1 h-5 pt-1 overflow-hidden select-none">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((bar) => {
                  const randomDelay = Math.random() * -1.5;
                  return (
                    <div
                      key={bar}
                      className="w-1 bg-indigo-505/50 dark:bg-indigo-400/40 rounded-t-full flex-1"
                      style={{
                        animation: `equalizerBars 1s ease-in-out infinite alternate`,
                        animationDelay: `${randomDelay}s`,
                        height: isRunning ? "100%" : "20%"
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Inject custom keyframe styles for equalizer bars */}
      <style>{`
        @keyframes equalizerBars {
          0% { height: 15%; }
          100% { height: 100%; }
        }
      `}</style>
    </div>
  );
}
