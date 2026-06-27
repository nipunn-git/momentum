# Momentum AI

Momentum AI is a highly polished, professional, full-stack productivity workspace that combines elegant task management, detailed productivity analytics, a smart pomodoro focus timer with integrated ambient sound mixers, and an interactive server-side Gemini AI assistant.

This application is built with a modern tech stack featuring **React 19**, **Vite**, **Express**, and **Tailwind CSS v4** for lightning-fast speeds and clean architecture.

---

## Key Features

- 📊 **Dynamic Dashboard & Analytics**: Get immediate insights into pending, overdue, and completed tasks alongside responsive charts tracking daily productivity over the past week.
- ⏱️ **Focus Mode (Pomodoro Timer)**: A beautifully designed interactive timer with work, short break, and long break intervals, integrated with an ambient sound mixer to optimize focus.
- 💬 **AIAssistant**: A state-of-the-art server-side Gemini chatbot to suggest task workflows, answer operational questions, and recommend optimized routines.
- 🗂️ **Task & Category Customization**: Organize your workspace with visual priority weightings, custom deadlines, specific durations, subtasks, and distinct categories.
- 🏆 **Goals & Achievements Tracker**: Level up your gamified productivity index and earn XP points as you log tasks and complete challenges.
- 🔍 **Command Palette & Global Search**: Quickly navigate the app, find tasks, or trigger modal workflows with a global `Cmd/Ctrl + K` menu.

---

## Project Structure

```text
├── assets/             # Static visual assets (icons, logo images, etc.)
├── data/               # Persistent JSON stores / backup configurations
├── src/
│   ├── components/     # Modular view controllers (Dashboard, Sidebar, FocusMode, etc.)
│   ├── App.tsx         # Main UI Router and Layout wrapper
│   ├── main.tsx        # Client React entry point
│   └── index.css       # Global styling & Tailwind CSS imports
├── server.ts           # Full-stack Express server with integrated Vite middleware
├── package.json        # Dependencies & compilation scripts
├── tsconfig.json       # TypeScript configuration
└── vite.config.ts      # Vite bundler configuration
```

---

## Local Setup Instructions

Follow these steps to open, install, build, and run Momentum AI on your local computer.

### 1. Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18 or higher is recommended)
- **npm** (v9 or higher, usually comes with Node.js)

### 2. Configure Environment Variables

Create a `.env` file in the root directory by copying the `.env.example` file:

```bash
cp .env.example .env
```

Open the `.env` file and provide values for the following variables:
- `GEMINI_API_KEY`: Your Google Gemini API Key. Get one from Google AI Studio.
- `APP_URL`: The local server URL (typically `http://localhost:3000`).

```env
GEMINI_API_KEY="your_actual_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

### 3. Install Dependencies

Install the required npm packages by running:

```bash
npm install
```

---

## Running the Application

### Development Mode

To start the development server with Hot Module Replacement and live typescript execution:

```bash
npm run dev
```

The application will launch on **[http://localhost:3000](http://localhost:3000)**. The Express backend handles server-side API requests and proxies front-end bundle assets seamlessly.

### Production Build

To build the application for production, bundling assets and compiling the Express server into optimized Node/CommonJS code:

```bash
# Clean previous builds
npm run clean

# Build front-end and bundle the server
npm run build
```

The compilation compiles:
1. The React application into static assets in `dist/`.
2. The TypeScript Express backend into a single, optimized file: `dist/server.cjs`.

### Start Production Server

To run the compiled production build:

```bash
npm run start
```

The app will now run on **[http://localhost:3000](http://localhost:3000)** using the production bundles.

---

## Code Quality & Linting

Verify type safety and lint configurations with the following command:

```bash
npm run lint
```
