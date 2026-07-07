export type Role = "user" | "assistant";

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

export interface Reminder {
  id: string;
  text: string;
  remindAt: number | null;
  isDone: boolean;
  createdAt: number;
}
