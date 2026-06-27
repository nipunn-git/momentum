/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { Task, ChatMessage } from "./src/types.ts";

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to data file
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "tasks.json");

// Ensure data directory and file exist
function initializeStorage() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      // Create with an empty array or default tasks
      const defaultTasks: Task[] = [
        {
          id: "welcome-task-1",
          username: "alex",
          title: "Explore your Premium Dashboard 🚀",
          description: "Complete your first task and watch your animated productivity score soar!",
          deadline: new Date().toISOString().split("T")[0],
          completed: false,
          createdAt: new Date().toISOString(),
          priority: "high",
          category: "Work",
          duration: "15m",
          subtasks: [
            { id: "sub-1-1", title: "Complete this setup guide", completed: true },
            { id: "sub-1-2", title: "Check out the priority panel", completed: false }
          ]
        },
        {
          id: "welcome-task-2",
          username: "alex",
          title: "Ask the AI Assistant for coaching 💡",
          description: "Click on 'AI Assistant' in the sidebar to ask for schedule prioritization or subtask suggestions.",
          deadline: new Date(Date.now() + 86400000).toISOString().split("T")[0],
          completed: false,
          createdAt: new Date().toISOString(),
          priority: "medium",
          category: "Learn",
          duration: "30m",
          subtasks: []
        },
        {
          id: "welcome-task-3",
          username: "alex",
          title: "Master deep focus sessions 🔮",
          description: "Create a new task with 'High' priority and tag it with 'Personal' category.",
          deadline: new Date(Date.now() + 172800000).toISOString().split("T")[0],
          completed: false,
          createdAt: new Date().toISOString(),
          priority: "low",
          category: "Personal",
          duration: "1h",
          subtasks: []
        }
      ];
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultTasks, null, 2), "utf-8");
    }
  } catch (error) {
    console.error("Failed to initialize local JSON file storage:", error);
  }
}

initializeStorage();

// Read all tasks from JSON
function readAllTasks(): Task[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(data) as Task[];
    }
  } catch (error) {
    console.error("Error reading tasks file:", error);
  }
  return [];
}

// Write tasks to JSON
function writeAllTasks(tasks: Task[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing tasks file:", error);
  }
}

// --- API ENDPOINTS ---

// GET tasks for a user
app.get("/api/tasks", (req, res) => {
  const { username } = req.query;
  if (!username || typeof username !== "string") {
    res.status(400).json({ error: "Username parameter is required" });
    return;
  }

  const allTasks = readAllTasks();
  const userTasks = allTasks.filter((t) => t.username.toLowerCase() === username.toLowerCase());
  res.json(userTasks);
});

// POST (Add or Edit) task
app.post("/api/tasks", (req, res) => {
  const { username, task } = req.body;
  if (!username || typeof username !== "string") {
    res.status(400).json({ error: "Username is required" });
    return;
  }
  if (!task) {
    res.status(400).json({ error: "Task content is required" });
    return;
  }

  const allTasks = readAllTasks();

  if (task.id) {
    // Edit flow
    const index = allTasks.findIndex((t) => t.id === task.id && t.username.toLowerCase() === username.toLowerCase());
    if (index !== -1) {
      allTasks[index] = {
        ...allTasks[index],
        title: task.title ?? allTasks[index].title,
        description: task.description ?? allTasks[index].description,
        deadline: task.deadline ?? allTasks[index].deadline,
        completed: task.completed ?? allTasks[index].completed,
        priority: task.priority ?? allTasks[index].priority ?? 'medium',
        category: task.category ?? allTasks[index].category ?? 'Work',
        duration: task.duration ?? allTasks[index].duration ?? '1h',
        subtasks: task.subtasks ?? allTasks[index].subtasks ?? []
      };
      writeAllTasks(allTasks);
      res.json(allTasks[index]);
    } else {
      res.status(404).json({ error: "Task not found" });
    }
  } else {
    // Create flow
    const newTask: Task = {
      id: "task-" + Date.now() + "-" + Math.random().toString(36).substr(2, 9),
      username: username.toLowerCase(),
      title: task.title || "Untitled Task",
      description: task.description || "",
      deadline: task.deadline || new Date().toISOString().split("T")[0],
      completed: false,
      createdAt: new Date().toISOString(),
      priority: task.priority || 'medium',
      category: task.category || 'Work',
      duration: task.duration || '1h',
      subtasks: task.subtasks || []
    };
    allTasks.push(newTask);
    writeAllTasks(allTasks);
    res.status(201).json(newTask);
  }
});

// DELETE task
app.delete("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { username } = req.query;

  if (!username || typeof username !== "string") {
    res.status(400).json({ error: "Username query parameter is required" });
    return;
  }

  const allTasks = readAllTasks();
  const filteredTasks = allTasks.filter(
    (t) => !(t.id === id && t.username.toLowerCase() === username.toLowerCase())
  );

  if (allTasks.length === filteredTasks.length) {
    res.status(404).json({ error: "Task not found or unauthorized" });
    return;
  }

  writeAllTasks(filteredTasks);
  res.json({ success: true });
});

// POST AI Assistant Chat matching instructions
app.post("/api/ai/chat", async (req, res) => {
  const { username, messages, tasks } = req.body;

  if (!username) {
    res.status(400).json({ error: "Username is required" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    res.json({
      reply: "Hello! It looks like my Google Gemini API Key is not configured yet. Please configure the **GEMINI_API_KEY** via the **Settings > Secrets** panel in AI Studio so I can assist you dynamically! \n\nIn the meantime, feel free to manage your tasks on the Dashboard!"
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    // Provide detailed task state representation
    const activeTasksStr = tasks && tasks.length > 0
      ? tasks.map((t: Task) => `- [${t.completed ? "x" : " "}] "${t.title}" | Priority: ${t.priority || "medium"} | Category: ${t.category || "Work"} | Duration: ${t.duration || "1h"} | Deadline: ${t.deadline}\n  Description: "${t.description || "No description"}"\n  Subtasks: ${t.subtasks && t.subtasks.length > 0 ? t.subtasks.map(s => `[${s.completed ? "✓" : " "}] ${s.title}`).join(", ") : "None"}`).join("\n")
      : "No tasks created yet.";

    const systemInstruction = `You are the Momentum AI Assistant, an elegant, premium, and highly analytical productivity copilot.
Your user is ${username}.

Your capabilities are expanded. You excel at:
1. **Prioritizing Tasks**: Suggest which tasks should be addressed first based on priority (low/medium/high), urgency of deadlines, and estimated durations.
2. **Detailed Reasoning**: Always offer clear, strategic, and high-level behavioral arguments for your recommendations.
3. **Subtask Breakdown**: Help users decompose major tasks into beautifully itemized subtask lists, each with suggested duration shares (e.g., "- Researching (15m)").
4. **Time Allocation & Duration Estimates**: Help estimate completion time for individual items or full schedules.
5. **Optimal Daily Scheduling**: Suggest the best order (e.g., "Deep Work First", "Eat the Frog", or "Quick Wins") to accomplish today's tasks.
6. **Productivity Optimization**: Advise on habits, category diversification, overload mitigation, and work-life balance using the existing tasks.

Strict constraints:
- Under NO circumstances do you directly modify, edit, or delete items on your own. Keep all recommendations purely advisory, but formulate them clearly in beautiful layout so that users can execute them manually on the dashboard.
- Keep your tone inspiring, clear, crisp, and clean—like a helpful, elite coach.
- Format your suggestions beautifully with clean Markdown typography (bold titles, blockquotes, code-accented metadata tags, or styled bullet lists) that looks outstanding on a dark/light glass panel.

Here is the current rich task ledger for user ${username}:
${activeTasksStr}`;

    // Convert messages array to prompt
    // We can concatenate or pass formatted chat history
    let chatHistoryPrompt = "";
    if (messages && messages.length > 0) {
      chatHistoryPrompt = messages.map((m: ChatMessage) => {
        return `${m.sender === "user" ? "User" : "Assistant"}: ${m.text}`;
      }).join("\n");
    }

    const finalPrompt = `${chatHistoryPrompt}\n\nAssistant:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: finalPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I apologize, I could not generate a response. Please try again!";
    res.json({ reply: replyText });

  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: "Failed to query Gemini API: " + error.message });
  }
});

// --- VITE MIDDLEWARE AND STATIC SERVING ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Momentum AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
