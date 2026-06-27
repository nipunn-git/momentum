/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { Compass, Sparkles, User, ArrowRight, CheckCircle } from "lucide-react";

interface LoginProps {
  onLogin: (username: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setError("Please choose a username to continue.");
      return;
    }
    if (trimmed.length < 2) {
      setError("Username must be at least 2 characters.");
      return;
    }
    if (trimmed.length > 20) {
      setError("Username can be at most 20 characters.");
      return;
    }
    onLogin(trimmed);
  };

  const handleDemoLogin = (demoName: string) => {
    onLogin(demoName);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 overflow-hidden">
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        id="login-card" 
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 transition-all relative overflow-hidden"
      >
        <div className="flex flex-col items-center mb-8 text-center">
          <motion.div 
            whileHover={{ rotate: 15, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
            className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xs text-white mb-4 border border-indigo-500/20"
          >
            <Compass className="w-8 h-8" />
          </motion.div>
          <h1 className="text-3xl font-extrabold tracking-tight font-display text-slate-900 dark:text-white">
            Momentum AI
          </h1>
          <p className="text-xs mt-2 text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
            A beautiful, focused attention ledger with dynamic co-pilot strategy assistance.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Your Identifier Label
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                id="username-input"
                type="text"
                placeholder="e.g., alex"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError("");
                }}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-550 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs transition-all"
              />
            </div>
            {error && (
              <span className="block text-[10px] font-mono text-rose-500 mt-1 font-bold">
                {error}
              </span>
            )}
          </div>

          <button
            id="login-button"
            type="submit"
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider font-mono rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer border border-indigo-500/20"
          >
            Launch System
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-x-0 h-[1px] bg-slate-200 dark:bg-slate-800" />
          <span className="relative px-3 bg-white dark:bg-slate-900 text-[9px] text-slate-400 dark:text-slate-500 font-extrabold font-mono uppercase tracking-widest">
            OR EXPLORE DEMO
          </span>
        </div>

        <button
          id="demo-login-alex"
          onClick={() => handleDemoLogin("alex")}
          className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 font-bold text-xs font-mono uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          Quick Entry: alex
        </button>
      </motion.div>
    </div>
  );
}
