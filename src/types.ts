/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Task {
  id: string;
  username: string;
  title: string;
  description: string;
  deadline: string; // YYYY-MM-DD or date format
  completed: boolean;
  createdAt: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  duration?: string; // e.g., '30m', '1h', '2h'
  subtasks?: Array<{
    id: string;
    title: string;
    completed: boolean;
  }>;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface UserSession {
  username: string;
}
