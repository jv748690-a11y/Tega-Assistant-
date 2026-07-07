import { supabase } from "./supabase";
import type { Conversation, Message } from "../types";

export async function listConversations(userId: string): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from("conversations")
    .select("id, title, created_at, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to list conversations:", error);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime(),
  }));
}

export async function createConversation(userId: string, title = "New conversation"): Promise<Conversation | null> {
  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: userId, title })
    .select()
    .single();

  if (error) {
    console.error("Failed to create conversation:", error);
    return null;
  }

  return {
    id: data.id,
    title: data.title,
    createdAt: new Date(data.created_at).getTime(),
    updatedAt: new Date(data.updated_at).getTime(),
  };
}

export async function renameConversation(conversationId: string, title: string): Promise<void> {
  const { error } = await supabase
    .from("conversations")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", conversationId);

  if (error) console.error("Failed to rename conversation:", error);
}

export async function touchConversation(conversationId: string): Promise<void> {
  const { error } = await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId);

  if (error) console.error("Failed to touch conversation:", error);
}

export async function deleteConversation(conversationId: string): Promise<void> {
  const { error } = await supabase.from("conversations").delete().eq("id", conversationId);
  if (error) console.error("Failed to delete conversation:", error);
}

export async function loadConversationMessages(conversationId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("id, role, content, created_at")
    .eq("conversation_id", conversationId)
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

export async function saveConversationMessage(
  userId: string,
  conversationId: string,
  message: Message
): Promise<void> {
  const { error } = await supabase.from("messages").insert({
    user_id: userId,
    conversation_id: conversationId,
    role: message.role,
    content: message.content,
  });

  if (error) console.error("Failed to save message:", error);
}
