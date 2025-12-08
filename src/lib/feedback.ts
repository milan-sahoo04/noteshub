import { supabase } from "./supabase";

export interface FeedbackItem {
  id: number;
  user_id: string;
  user_name: string | null;
  message: string;
  created_at: string;
  edited_at: string | null;
  is_deleted: boolean;
}

/* --------------------------------------------------------------
   Fetch all feedback (sorted by newest first)
-------------------------------------------------------------- */
export async function getFeedback(): Promise<FeedbackItem[]> {
  const { data, error } = await supabase
    .from("global_feedback")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Fetch feedback error", error);
    return [];
  }
  return data || [];
}

/* --------------------------------------------------------------
   Add a new feedback message
-------------------------------------------------------------- */
export async function addFeedback({
  userId,
  userName,
  message,
}: {
  userId: string;
  userName: string | null;
  message: string;
}) {
  const { error } = await supabase.from("global_feedback").insert({
    user_id: userId,
    user_name: userName,
    message,
  });

  if (error) console.error("Add feedback error:", error);
}

/* --------------------------------------------------------------
   Edit own feedback
-------------------------------------------------------------- */
export async function editFeedback(id: number, message: string) {
  const { error } = await supabase
    .from("global_feedback")
    .update({
      message,
      edited_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) console.error("Edit feedback error:", error);
}

/* --------------------------------------------------------------
   Soft delete
-------------------------------------------------------------- */
export async function deleteFeedback(id: number) {
  const { error } = await supabase
    .from("global_feedback")
    .update({ is_deleted: true })
    .eq("id", id);

  if (error) console.error("Delete feedback error:", error);
}
