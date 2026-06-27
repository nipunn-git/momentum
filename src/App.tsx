/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Task, ChatMessage } from "./types";
import Login from "./components/Login";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import MyTasksView from "./components/MyTasksView";
import AIAssistantView from "./components/AIAssistantView";
import FocusModeView from "./components/FocusModeView";
import AnalyticsView from "./components/AnalyticsView";
import CategoriesView from "./components/CategoriesView";
import GoalsView from "./components/GoalsView";
import CompletedView from "./components/CompletedView";
import ActivityView from "./components/ActivityView";
import SettingsView from "./components/SettingsView";
import CommandPalette from "./components/CommandPalette";
import TaskModal from "./components/TaskModal";
import { AlertCircle } from "lucide-react";

export default function App() {
  // Session State
  const [username, setUsername] = useState<string>(() => {
    return localStorage.getItem("momentum_username") || "";
  });

  // UI States (extended to support all redesigned sections)
  const [currentView, setCurrentView] = useState<string>("dashboard");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("momentum_dark_mode") === "true";
  });

  // Command Palette Toggle State
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Dynamic Theme Accent State
  const [accent, setAccent] = useState(() => {
    return localStorage.getItem("momentum_theme_accent") || "indigo";
  });

  // Listen to visual theme accent updates in real-time
  useEffect(() => {
    const handleAccentUpdate = () => {
      const saved = localStorage.getItem("momentum_theme_accent") || "indigo";
      setAccent(saved);
    };
    window.addEventListener("momentum_accent_updated", handleAccentUpdate);
    return () => window.removeEventListener("momentum_accent_updated", handleAccentUpdate);
  }, []);

  // Keyboard listener for Cmd/Ctrl + K Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Tasks and Chat state elements
  const [tasks, setTasks] = useState<Task[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const historical = localStorage.getItem("momentum_chat_messages");
    return historical ? JSON.parse(historical) : [];
  });

  // Modal Control
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Status indicators
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [alertError, setAlertError] = useState("");

  // Sync dark theme with body tag for utility matching
  useEffect(() => {
    localStorage.setItem("momentum_dark_mode", String(darkMode));
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  // Sync chat messages to client state storage
  useEffect(() => {
    localStorage.setItem("momentum_chat_messages", JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Read tasks upon login
  useEffect(() => {
    if (username) {
      fetchUserTasks();
    }
  }, [username]);

  const fetchUserTasks = async () => {
    setIsLoadingTasks(true);
    setAlertError("");
    try {
      const response = await fetch(`/api/tasks?username=${encodeURIComponent(username)}`);
      if (!response.ok) {
        throw new Error("Failed to load your tasks ledger from fullstack host");
      }
      const data = await response.json();
      setTasks(data);
    } catch (err: any) {
      console.error(err);
      setAlertError(err.message || "Could not retrieve tasks.");
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleLogin = (selectedUser: string) => {
    const cleanUser = selectedUser.trim().toLowerCase();
    localStorage.setItem("momentum_username", cleanUser);
    setUsername(cleanUser);
    setCurrentView("dashboard");

    // Add activity log entry
    logWorkspaceActivity(`User "${cleanUser}" onboarded as momentum pilot.`);
  };

  const handleLogout = () => {
    localStorage.removeItem("momentum_username");
    localStorage.removeItem("momentum_chat_messages");
    localStorage.removeItem("momentum_activity_log");
    setUsername("");
    setTasks([]);
    setChatMessages([]);
  };

  // Helper to log activities chronologically
  const logWorkspaceActivity = (text: string) => {
    const historical = localStorage.getItem("momentum_activity_log");
    const parsed = historical ? JSON.parse(historical) : [];
    const entry = {
      id: "act-" + Date.now(),
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split("T")[0]
    };
    localStorage.setItem("momentum_activity_log", JSON.stringify([entry, ...parsed]));
  };

  // CREATE or UPDATE task dispatch trigger
  const handleSaveTask = async (taskData: { 
    title: string; 
    description: string; 
    deadline: string; 
    completed?: boolean; 
    id?: string;
    priority?: "low" | "medium" | "high";
    category?: string;
    duration?: string;
    subtasks?: Array<{ id: string; title: string; completed: boolean }>;
  }) => {
    setAlertError("");
    const isNew = !taskData.id;
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username,
          task: taskData
        })
      });

      if (!response.ok) {
        throw new Error("Could not save task onto local JSON file");
      }

      await fetchUserTasks(); // Refresh state list
      logWorkspaceActivity(
        isNew 
          ? `Created new attention cycle target: "${taskData.title}"` 
          : `Calibrated focus parameters for task: "${taskData.title}"`
      );
    } catch (err: any) {
      console.error(err);
      setAlertError(err.message || "Failed to commit task revisions.");
    }
  };

  // DELETE task click trigger
  const handleDeleteTask = async (taskId: string) => {
    setAlertError("");
    const taskToDelete = tasks.find(t => t.id === taskId);
    try {
      const response = await fetch(`/api/tasks/${taskId}?username=${encodeURIComponent(username)}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Could not delete selected task.");
      }

      await fetchUserTasks(); // Refresh state list
      if (taskToDelete) {
        logWorkspaceActivity(`Purged attention cycle: "${taskToDelete.title}"`);
      }
    } catch (err: any) {
      console.error(err);
      setAlertError(err.message || "Failed to clear task.");
    }
  };

  // Quick checkbox complete/incomplete toggle trigger
  const handleToggleComplete = async (task: Task) => {
    const nextCompletedState = !task.completed;
    await handleSaveTask({
      id: task.id,
      title: task.title,
      description: task.description,
      deadline: task.deadline,
      completed: nextCompletedState,
      priority: task.priority,
      category: task.category,
      duration: task.duration,
      subtasks: task.subtasks
    });

    logWorkspaceActivity(
      nextCompletedState 
        ? `Completed attention anchor cycle: "${task.title}"`
        : `Restored archived task back to active ledger: "${task.title}"`
    );
  };

  // Send message chat mechanics with server Gemini AI
  const handleSendChatMessage = async (text: string) => {
    if (!text.trim() || isSendingChat) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = {
      id: "msg-" + Date.now(),
      sender: "user",
      text,
      timestamp
    };

    const updatedMessages = [...chatMessages, userMessage];
    setChatMessages(updatedMessages);
    setIsSendingChat(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username,
          messages: updatedMessages,
          tasks
        })
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();
      
      const aiResponse: ChatMessage = {
        id: "msg-" + (Date.now() + 1),
        sender: "ai",
        text: data.reply || "No reply was returned.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages((prev) => [...prev, aiResponse]);

    } catch (err: any) {
      console.error(err);
      const errorResponse: ChatMessage = {
        id: "msg-" + (Date.now() + 1),
        sender: "ai",
        text: "I encountered an error trying to connect to my core optimization engine. Please ensure your Express developer server is active and the GEMINI_API_KEY is supplied inside the Secrets panel. \n\nDetails: " + err.message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, errorResponse]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleClearChat = () => {
    setChatMessages([]);
  };

  const handleOpenAddTask = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  // Resolve accent color hex values to dynamic CSS variables
  const accentHexes: Record<string, string[]> = {
    indigo: ["#4F46E5", "#6366F1", "#818CF8", "rgba(99, 102, 241, 0.1)"],
    violet: ["#7C3AED", "#8B5CF6", "#A78BFA", "rgba(139, 92, 246, 0.1)"],
    emerald: ["#059669", "#10B981", "#34D399", "rgba(16, 185, 129, 0.1)"],
    amber: ["#D97706", "#F59E0B", "#FBBF24", "rgba(245, 158, 11, 0.1)"],
    rose: ["#E11D48", "#F43F5E", "#FB7185", "rgba(244, 63, 94, 0.1)"]
  };

  const chosenAccent = accentHexes[accent] || accentHexes.indigo;

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${darkMode ? "dark text-slate-100 bg-slate-950" : "text-slate-800 bg-slate-50"}`}>
      
      {/* Legendary dynamic accent-override <style> element */}
      <style>{`
        :root {
          --color-indigo-750: ${chosenAccent[0]};
          --color-indigo-700: ${chosenAccent[0]};
          --color-indigo-650: ${chosenAccent[0]};
          --color-indigo-605: ${chosenAccent[0]};
          --color-indigo-600: ${chosenAccent[0]};
          --color-indigo-550: ${chosenAccent[1]};
          --color-indigo-505: ${chosenAccent[1]};
          --color-indigo-500: ${chosenAccent[1]};
          --color-indigo-455: ${chosenAccent[2]};
          --color-indigo-405: ${chosenAccent[2]};
          --color-indigo-400: ${chosenAccent[2]};
          --color-indigo-355: ${chosenAccent[2]};
          --color-indigo-350: ${chosenAccent[2]};
          --color-indigo-305: ${chosenAccent[2]};
          --color-indigo-300: ${chosenAccent[3]};
          --accent-glow: ${chosenAccent[3]};
        }
      `}</style>

      {!username ? (
        <div className="relative flex items-center justify-center min-h-screen z-10 w-full">
          <Login onLogin={handleLogin} />
        </div>
      ) : (
        <div className="relative flex h-screen overflow-hidden z-10">
          
          {/* Left Side Menu Collapsible Sidebar */}
          <Sidebar
            currentView={currentView}
            onViewChange={setCurrentView}
            username={username}
            onLogout={handleLogout}
            darkMode={darkMode}
            onThemeToggle={() => setDarkMode(!darkMode)}
            onQuickAddTask={handleOpenAddTask}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          />

          {/* Right Side Master Layout Canvas */}
          <main className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Subtle diagnostics alerting bar */}
            {alertError && (
              <div className="bg-rose-500/10 border-b border-rose-500/20 text-rose-600 dark:text-rose-450 text-xs px-6 py-2.5 flex items-center justify-between font-medium z-40 shrink-0">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>Error: {alertError}</span>
                </div>
                <button 
                  onClick={() => setAlertError("")} 
                  className="hover:underline font-bold text-[10px] uppercase font-mono cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Main Content Area */}
            <div className="p-6 md:p-8 flex-1 overflow-y-auto relative z-10">
              {isLoadingTasks && tasks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center space-y-3">
                  <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Loading focus metrics...
                  </span>
                </div>
              ) : currentView === "dashboard" ? (
                <DashboardView
                  username={username}
                  tasks={tasks}
                  onAddTaskClick={handleOpenAddTask}
                  onEditTaskClick={handleOpenEditTask}
                  onDeleteTask={handleDeleteTask}
                  onToggleComplete={handleToggleComplete}
                />
              ) : currentView === "tasks" ? (
                <MyTasksView
                  username={username}
                  tasks={tasks}
                  onAddTaskClick={handleOpenAddTask}
                  onEditTaskClick={handleOpenEditTask}
                  onDeleteTask={handleDeleteTask}
                  onToggleComplete={handleToggleComplete}
                />
              ) : currentView === "ai-assistant" ? (
                <AIAssistantView
                  username={username}
                  tasks={tasks}
                  messages={chatMessages}
                  onSendMessage={handleSendChatMessage}
                  onClearChat={handleClearChat}
                  isSending={isSendingChat}
                />
              ) : currentView === "focus" ? (
                <FocusModeView
                  tasks={tasks}
                  onCompleteTask={handleToggleComplete}
                />
              ) : currentView === "analytics" ? (
                <AnalyticsView
                  tasks={tasks}
                />
              ) : currentView === "categories" ? (
                <CategoriesView
                  tasks={tasks}
                />
              ) : currentView === "goals" ? (
                <GoalsView
                  tasks={tasks}
                />
              ) : currentView === "completed" ? (
                <CompletedView
                  tasks={tasks}
                  onToggleComplete={handleToggleComplete}
                  onDeleteTask={handleDeleteTask}
                />
              ) : currentView === "activity" ? (
                <ActivityView />
              ) : currentView === "settings" ? (
                <SettingsView
                  onLogout={handleLogout}
                  darkMode={darkMode}
                  onThemeToggle={() => setDarkMode(!darkMode)}
                />
              ) : (
                <div className="py-12 text-center text-xs text-slate-500 italic">
                  Calibration sequence pending. Selecting dashboard path.
                </div>
              )}
            </div>
          </main>
        </div>
      )}

      {/* Command Palette (Ctrl/Cmd + K) Modal overlay */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onViewChange={setCurrentView}
        onAddTask={handleOpenAddTask}
        onEditTask={handleOpenEditTask}
        darkMode={darkMode}
        onThemeToggle={() => setDarkMode(!darkMode)}
        tasks={tasks}
      />

      {/* Adding / Editing Modal Dialog */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        task={editingTask}
      />
    </div>
  );
}
