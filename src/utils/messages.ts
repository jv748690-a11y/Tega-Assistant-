import { supabase } from "./supabase";
import type { Message } from "../types";

export async function loadMessages(userId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("id, role, content, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load messages:", error);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    role: row.role,
    content: row.content,
    timestamp: new Date(row.created_at).getTime(),
  }));
}

export async function saveMessage(userId: string, message: Message): Promise<void> {
  const { error } = await supabase.from("messages").insert({
    user_id: userId,
    role: message.role,
    content: message.content,
  });

  if (error) {
    console.error("Failed to save message:", error);
  }
}
