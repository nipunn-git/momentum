/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Trash2, 
  Compass, 
  Terminal, 
  Cpu, 
  Layers, 
  Flame, 
  Kanban,
  FileText
} from "lucide-react";
import { Task, ChatMessage } from "../types";

interface AIAssistantViewProps {
  username: string;
  tasks: Task[];
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onClearChat: () => void;
  isSending: boolean;
}

// Custom Markdown parser that styles lists, bold, headers, and code snippets beautifully
function SimpleMarkdown({ text }: { text: string }) {
  if (!text) return null;

  const lines = text.split("\n");

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
      {lines.map((line, idx) => {
        let content = line.trim();

        // Check for header level 3
        if (content.startsWith("### ")) {
          return (
            <h4 key={idx} className="text-xs font-bold font-mono tracking-widest uppercase text-indigo-600 dark:text-indigo-400 mt-4 mb-2">
              {content.substring(4)}
            </h4>
          );
        }
        
        // Check for header level 2
        if (content.startsWith("## ")) {
          return (
            <h3 key={idx} className="text-sm font-extrabold font-display text-indigo-750 dark:text-indigo-305 mt-4 mb-1.5 flex items-center gap-2 border-b border-slate-100 dark:border-white/5 pb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              {content.substring(3)}
            </h3>
          );
        }

        // Check for header level 1
        if (content.startsWith("# ")) {
          return (
            <h2 key={idx} className="text-base font-black font-display text-slate-900 dark:text-white mt-5 mb-2">
              {content.substring(2)}
            </h2>
          );
        }

        // Check for bullet list
        if (content.startsWith("- ") || content.startsWith("* ")) {
          const listText = content.substring(2);
          return (
            <div key={idx} className="flex items-start gap-2 my-1 pl-1">
              <span className="text-indigo-500 dark:text-indigo-400 mt-1.5 shrink-0 text-xs">•</span>
              <p className="text-slate-700 dark:text-slate-350">
                {parseBold(listText)}
              </p>
            </div>
          );
        }

        // Numbered lists
        const numMatch = content.match(/^(\d+)\.\s(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5 my-1.5 pl-1">
              <span className="font-mono text-[10px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-450 px-1 py-0.5 rounded font-bold shrink-0 mt-0.5">
                {numMatch[1]}
              </span>
              <p className="text-slate-705 dark:text-slate-300">
                {parseBold(numMatch[2])}
              </p>
            </div>
          );
        }

        // Quotes block
        if (content.startsWith("> ")) {
          const quoteText = content.substring(2);
          return (
            <blockquote key={idx} className="pl-4 border-l-2 border-indigo-500 dark:border-indigo-405 italic my-2 bg-indigo-500/5 py-1.5 pr-2 rounded-r-xl text-xs text-slate-650 dark:text-slate-400 font-medium">
              {parseBold(quoteText)}
            </blockquote>
          );
        }

        // Empty lines
        if (content === "") {
          return <div key={idx} className="h-1" />;
        }

        // Standard line
        return (
          <p key={idx} className="text-slate-800 dark:text-slate-205 leading-relaxed">
            {parseBold(line)}
          </p>
        );
      })}
    </div>
  );
}

// Helper to highlight **bold** text inside standard paragraphs
function parseBold(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-bold text-slate-905 dark:text-white bg-slate-100/40 dark:bg-white/5 px-1 py-0.5 rounded text-xs">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

const STEP_LOADERS = [
  "Auditing task priorities...",
  "Running G-35 optimization cycle...",
  "Formatting productivity breakdown...",
  "Interfacing with your current Attention ledger..."
];

export default function AIAssistantView({
  username,
  tasks,
  messages,
  onSendMessage,
  onClearChat,
  isSending
}: AIAssistantViewProps) {
  const [inputText, setInputText] = useState("");
  const [loaderIndex, setLoaderIndex] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Cycle loader explanations for smart look
  useEffect(() => {
    if (!isSending) return;
    const interval = setInterval(() => {
      setLoaderIndex((prev) => (prev + 1) % STEP_LOADERS.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [isSending]);

  // Handle autoscroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isSending) return;
    onSendMessage(trimmed);
    setInputText("");
  };

  const handleSuggestionClick = (suggestionText: string) => {
    if (isSending) return;
    onSendMessage(suggestionText);
  };

  // Find high priority task or fallback to first task for breakdown advice
  const sampleTask = tasks.find(t => !t.completed && t.priority === "high") || tasks.find(t => !t.completed) || null;

  const suggestions = [
    {
      id: "suggest-first",
      label: "Prioritize my active cycles",
      prompt: "Based on my current tasks, priority levels, and deadlines, suggest the absolute best order to complete today's tasks. Give a brief, strategic explanation for your recommended hierarchy."
    },
    {
      id: "break-down",
      label: sampleTask ? `Break down: "${sampleTask.title}"` : "Break a task into subtasks",
      prompt: sampleTask 
        ? `Please break down my task "${sampleTask.title}" (Priority: ${sampleTask.priority || 'high'}, Category: ${sampleTask.category || 'Work'}) into a list of 4 distinct, itemized subtask stages. Also, estimate a precise time duration for each step.`
        : "Explain the best methodology to break a largeWork/Personal goal down into manageable subtasks. Give concrete examples."
    },
    {
      id: "optimize-habits",
      label: "Optimize daily workspace habits",
      prompt: "Based on my active ledger items, suggest 3 practical workspace optimization tips. For example, evaluate if my categories balance is healthy or if I am at risk of task overload."
    },
    {
      id: "estimate-duration",
      label: "Estimate total workload duration",
      prompt: "Add up the estimated durations of all my active pending tasks, evaluate my overall focus workload, and recommend a strategy (like Pomodoro, Time-boxing, or 50/10 schedules) to survive the day."
    }
  ];

  return (
    <div 
      id="ai-assistant-view" 
      className="flex flex-col h-[calc(100vh-9rem)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm"
    >
      {/* Upper Panel Banner */}
      <div className="px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9.5 w-9.5 rounded-xl bg-gradient-to-tr from-indigo-700 to-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-600/10">
            <Bot className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-black font-mono tracking-widest uppercase text-slate-900 dark:text-white">
                Co-Pilot Advisor
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-[9px] text-slate-500 dark:text-slate-450 font-mono mt-0.5 uppercase tracking-wide">
              INTELLIGENT FOCUS ENGINE • MODEL v3.5
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            id="clear-chat-btn"
            onClick={onClearChat}
            className="flex items-center gap-1.5 text-[9px] font-bold font-mono tracking-widest text-slate-500 hover:text-rose-605 dark:hover:text-rose-400 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            CLEAR FEED
          </button>
        )}
      </div>

      {/* Messages Scroll Canvas */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-5">
            <motion.div 
              animate={{ rotate: [0, 360] }}
              transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
              className="h-12 w-12 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-sm"
            >
              <Sparkles className="w-6 h-6 animate-pulse text-amber-500" />
            </motion.div>
            
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
                Strategic Attention Partner Active
              </h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed font-medium">
                Greetings, {username}. I am your non-intrusive advisor. I can prioritize your cycles, suggest optimal habit paths, decompose heavy anchors, or calculate time shares. 
              </p>
            </div>

            {/* Quick Action Suggestion pills */}
            <div className="pt-3 w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSuggestionClick(item.prompt)}
                  disabled={isSending}
                  className="p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-left border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-2xs hover:shadow-xs transition-all flex items-start gap-2.5 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span className="leading-snug">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((m) => {
              const isUser = m.sender === "user";
              return (
                <div
                  key={m.id}
                  className={`flex gap-3.5 max-w-[85%] ${
                    isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                  }`}
                >
                  {/* Icon Avatar */}
                  <div className={`h-8.5 w-8.5 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                    isUser 
                      ? "bg-indigo-605 text-white border-indigo-600/20" 
                      : "bg-white/40 dark:bg-white/10 text-indigo-650 dark:text-indigo-400 border-slate-200/40 dark:border-white/10"
                  }`}>
                    {isUser ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4.5 h-4.5" />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    isUser
                      ? "bg-indigo-600 text-white rounded-tr-none shadow-sm font-medium"
                      : "bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none shadow-2xs"
                  }`}>
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{m.text}</p>
                    ) : (
                      <SimpleMarkdown text={m.text} />
                    )}
                    <span className={`block text-[8px] mt-2.5 font-mono ${
                      isUser ? "text-indigo-200/80 text-right font-medium" : "text-slate-400 dark:text-slate-500 font-semibold"
                    }`}>
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Smart Typing Indicator and Skeleton Loaders */}
            {isSending && (
              <div className="flex gap-3.5 max-w-[82%] mr-auto">
                <div className="h-8.5 w-8.5 rounded-xl bg-white/40 dark:bg-white/10 border border-slate-200/40 dark:border-white/10 flex items-center justify-center shrink-0 shadow-2xs text-indigo-600 dark:text-indigo-400">
                  <Bot className="w-4.5 h-4.5 animate-spin-slow" />
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-2xl rounded-tl-none shadow-2xs flex items-center gap-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full animate-bounce" />
                  </div>
                  <motion.span 
                    key={loaderIndex}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    className="text-[10px] text-slate-550 dark:text-slate-450 font-mono tracking-wider uppercase font-bold"
                  >
                    {STEP_LOADERS[loaderIndex]}
                  </motion.span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* suggestion quick tag bar when chat is populated */}
      {messages.length > 0 && (
        <div className="px-6 py-2 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-nowrap flex gap-2 no-scrollbar">
          {suggestions.slice(0, 3).map((item) => (
            <button
              key={item.id}
              onClick={() => handleSuggestionClick(item.prompt)}
              disabled={isSending}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-300 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Composer Zone */}
      <form onSubmit={handleSubmit} className="p-4 px-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3 shrink-0">
        <input
          id="chat-input"
          type="text"
          placeholder="Tackle bottlenecks: 'How should I order my day?', 'Break down Spotlight task'..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isSending}
          className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all sm:text-xs disabled:opacity-50"
        />
        <button
          id="send-chat-button"
          type="submit"
          disabled={!inputText.trim() || isSending}
          className="p-3 bg-gradient-to-r from-indigo-650 to-indigo-600 hover:from-indigo-700 hover:to-indigo-650 text-white rounded-xl shadow-md cursor-pointer disabled:opacity-40 disabled:pointer-events-none hover:shadow-indigo-600/10 transition-all shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
