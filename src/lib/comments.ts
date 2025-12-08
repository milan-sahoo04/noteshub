import { supabase } from "./supabase";

// Fetch all comments for a note
export async function getComments(noteId: string) {
  const { data, error } = await supabase
    .from("note_comments")
    .select("*")
    .eq("note_id", noteId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}

// Add a new comment
export async function addComment({
  noteId,
  userId,
  userName,
  comment,
  parentId = null,
}: {
  noteId: string;
  userId: string;
  userName: string;
  comment: string;
  parentId?: number | null;
}) {
  const { data, error } = await supabase.from("note_comments").insert([
    {
      note_id: noteId,
      user_id: userId,
      user_name: userName,
      comment,
      parent_id: parentId,
    },
  ]);

  if (error) throw error;
  return data;
}

// Edit comment
export async function editComment(commentId: number, text: string) {
  const { data, error } = await supabase
    .from("note_comments")
    .update({
      comment: text,
      edited_at: new Date().toISOString(),
    })
    .eq("id", commentId);

  if (error) throw error;
  return data;
}

// Soft delete comment
export async function deleteComment(commentId: number) {
  const { data, error } = await supabase
    .from("note_comments")
    .update({ is_deleted: true, comment: "[deleted]" })
    .eq("id", commentId);

  if (error) throw error;
  return data;
}
