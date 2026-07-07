import { supabase } from "./supabase";
import type { Reminder } from "../types";

export async function listReminders(userId: string): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from("reminders")
    .select("id, text, remind_at, is_done, created_at")
    .eq("user_id", userId)
    .order("is_done", { ascending: true })
    .order("remind_at", { ascending: true, nullsFirst: false });

  if (error) {
    console.error("Failed to list reminders:", error);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    text: row.text,
    remindAt: row.remind_at ? new Date(row.remind_at).getTime() : null,
    isDone: row.is_done,
    createdAt: new Date(row.created_at).getTime(),
  }));
}

export async function addReminder(userId: string, text: string, remindAt: Date | null): Promise<void> {
  const { error } = await supabase.from("reminders").insert({
    user_id: userId,
    text,
    remind_at: remindAt ? remindAt.toISOString() : null,
  });

  if (error) console.error("Failed to add reminder:", error);
}

export async function toggleReminder(reminderId: string, isDone: boolean): Promise<void> {
  const { error } = await supabase.from("reminders").update({ is_done: isDone }).eq("id", reminderId);
  if (error) console.error("Failed to toggle reminder:", error);
}

export async function deleteReminder(reminderId: string): Promise<void> {
  const { error } = await supabase.from("reminders").delete().eq("id", reminderId);
  if (error) console.error("Failed to delete reminder:", error);
}
