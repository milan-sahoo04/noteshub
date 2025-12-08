import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

import {
  addComment,
  deleteComment,
  editComment,
  getComments,
} from "../lib/comments";

import { Loader2, MessageCircle, Smile, MoreHorizontal } from "lucide-react";

// ------------------------------------------------------
// Types
// ------------------------------------------------------
export interface NoteComment {
  id: number;
  note_id: string;
  user_id: string;
  user_name: string | null;
  comment: string;
  parent_id: number | null;
  is_deleted: boolean;
  edited_at: string | null;
  status: string;
  created_at: string;
}

interface Props {
  noteId: string;
  noteOwnerId?: string;
}

// ------------------------------------------------------
// Main Comment Component
// ------------------------------------------------------
export function NoteComments({ noteId, noteOwnerId }: Props) {
  const { user } = useAuth();

  const [comments, setComments] = useState<NoteComment[]>([]);
  const [loading, setLoading] = useState(true);

  const [newComment, setNewComment] = useState("");
  const [sending, setSending] = useState(false);

  const [replyTo, setReplyTo] = useState<NoteComment | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  // ------------------------------------------------------
  // Group threaded comments  (roots + replies)
  // ------------------------------------------------------
  const grouped = useMemo(() => {
    const roots: NoteComment[] = [];
    const children: Record<number, NoteComment[]> = {};

    comments.forEach((c) => {
      if (!c.parent_id) roots.push(c);
      else {
        if (!children[c.parent_id]) children[c.parent_id] = [];
        children[c.parent_id].push(c);
      }
    });

    return { roots, children };
  }, [comments]);

  // ------------------------------------------------------
  // Load + Real-time Sync
  // ------------------------------------------------------
  useEffect(() => {
    let alive = true;

    const load = async () => {
      const data = await getComments(noteId);
      if (alive) setComments(data as NoteComment[]);
      setLoading(false);
    };

    load();

    const channel = supabase
      .channel(`note-comments-${noteId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "note_comments",
          filter: `note_id=eq.${noteId}`,
        },
        (payload) => {
          setComments((prev) => {
            let updated = [...prev];

            if (payload.eventType === "INSERT") {
              updated.push(payload.new as NoteComment);
            } else if (payload.eventType === "UPDATE") {
              const idx = updated.findIndex((c) => c.id === payload.new.id);
              if (idx !== -1) updated[idx] = payload.new as NoteComment;
            } else if (payload.eventType === "DELETE") {
              updated = updated.filter((c) => c.id !== payload.old.id);
            }

            return updated.sort(
              (a, b) =>
                new Date(a.created_at).getTime() -
                new Date(b.created_at).getTime()
            );
          });
        }
      )
      .subscribe();

    return () => {
      alive = false;
      supabase.removeChannel(channel);
    };
  }, [noteId]);

  // ------------------------------------------------------
  // Add New Comment
  // ------------------------------------------------------
  const handleSend = async () => {
    if (!user || !newComment.trim()) return;

    setSending(true);
    try {
      await addComment({
        noteId,
        userId: user.id,
        userName: user.user_metadata?.full_name || user.email,
        comment: newComment.trim(),
        parentId: replyTo ? replyTo.id : null,
      });

      setNewComment("");
      setReplyTo(null);
    } finally {
      setSending(false);
    }
  };

  // ------------------------------------------------------
  // Save Edited Comment
  // ------------------------------------------------------
  const saveEdit = async () => {
    if (!editingId || !editingText.trim()) return;
    await editComment(editingId, editingText.trim());
    setEditingId(null);
    setEditingText("");
  };

  // ------------------------------------------------------
  // Delete Comment
  // ------------------------------------------------------
  const removeComment = async (id: number) => {
    if (!confirm("Delete this comment?")) return;
    await deleteComment(id);
  };

  // ------------------------------------------------------
  // UI Helpers
  // ------------------------------------------------------
  const initials = (name: string | null, email?: string | null) =>
    (name || email || "U").charAt(0).toUpperCase();

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const diff = (Date.now() - d.getTime()) / 1000;

    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return d.toLocaleDateString();
  };

  const isMine = (c: NoteComment) => user && c.user_id === user.id;
  const isAuthor = (c: NoteComment) => noteOwnerId === c.user_id;

  // ------------------------------------------------------
  // RENDER
  // ------------------------------------------------------
  return (
    <section className="mt-10" id="comments">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <MessageCircle className="w-5 h-5 text-gray-500" />
        <p className="text-sm font-semibold text-gray-700">
          Comments • {comments.length}
        </p>
      </div>

      {/* Comments List */}
      <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
        {loading && (
          <p className="flex items-center gap-2 text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading…
          </p>
        )}

        {!loading && grouped.roots.length === 0 && (
          <p className="text-gray-400 text-sm italic">
            Be the first to comment ✨
          </p>
        )}

        {grouped.roots.map((root) => (
          <CommentRow
            key={root.id}
            comment={root}
            replies={grouped.children[root.id] || []}
            isMine={isMine}
            isAuthor={isAuthor}
            initials={initials}
            formatTime={formatTime}
            replyTo={replyTo}
            setReplyTo={setReplyTo}
            editingId={editingId}
            setEditingId={setEditingId}
            editingText={editingText}
            setEditingText={setEditingText}
            saveEdit={saveEdit}
            deleteComment={removeComment}
          />
        ))}
      </div>

      {/* New Comment Box */}
      {user ? (
        <div className="mt-4 border-t pt-3">
          {replyTo && (
            <div className="text-xs text-gray-500 mb-1 flex justify-between">
              Replying to{" "}
              <span className="font-semibold">{replyTo.user_name}</span>
              <button
                onClick={() => setReplyTo(null)}
                className="text-indigo-500 text-[11px] uppercase"
              >
                cancel
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 p-[2px]">
              <div className="bg-white w-full h-full rounded-full flex items-center justify-center text-xs font-bold text-indigo-600">
                {initials(user.user_metadata?.full_name, user.email)}
              </div>
            </div>

            {/* Input Box */}
            <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-full focus-within:border-indigo-400">
              <input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment…"
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <Smile className="w-4 h-4 text-gray-400" />
            </div>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={!newComment.trim() || sending}
              className="text-indigo-600 disabled:text-gray-300 font-semibold text-sm"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post"}
            </button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-gray-500 mt-4">Sign in to comment.</p>
      )}
    </section>
  );
}

// ------------------------------------------------------
// INDIVIDUAL COMMENT ROW
// ------------------------------------------------------
function CommentRow({
  comment,
  replies,
  isMine,
  isAuthor,
  initials,
  formatTime,
  replyTo,
  setReplyTo,
  editingId,
  setEditingId,
  editingText,
  setEditingText,
  saveEdit,
  deleteComment,
}: any) {
  const [menu, setMenu] = useState(false);

  const softDeleted = comment.is_deleted;

  return (
    <div className="flex gap-3 group">
      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 p-[1px] mt-1">
        <div className="bg-white rounded-full w-full h-full flex items-center justify-center text-[10px] font-bold text-indigo-600">
          {initials(comment.user_name)}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        {/* Name + Time */}
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-gray-900">
            {comment.user_name}
          </span>

          {isAuthor(comment) && (
            <span className="text-[10px] px-1.5 py-0.5 bg-pink-50 text-pink-600 rounded-full font-bold">
              Author
            </span>
          )}

          <span className="text-[11px] text-gray-400">
            {formatTime(comment.created_at)}
          </span>
        </div>

        {/* Message or Edit Box */}
        {editingId === comment.id ? (
          <div className="flex gap-2 mt-1">
            <input
              value={editingText}
              onChange={(e) => setEditingText(e.target.value)}
              className="border px-2 py-1 text-sm rounded-md flex-1"
            />

            <button onClick={saveEdit} className="text-indigo-600 text-xs">
              Save
            </button>

            <button
              onClick={() => setEditingId(null)}
              className="text-gray-400 text-xs"
            >
              Cancel
            </button>
          </div>
        ) : (
          <p
            className={`text-sm mt-1 ${
              softDeleted ? "text-gray-400 italic" : "text-gray-800"
            }`}
          >
            {comment.comment}

            {comment.edited_at && !softDeleted && (
              <span className="text-gray-400 text-[11px] ml-1">• edited</span>
            )}
          </p>
        )}

        {/* Actions */}
        {!softDeleted && (
          <div className="flex items-center gap-4 text-[11px] text-gray-500 mt-1">
            <button
              onClick={() =>
                replyTo?.id === comment.id
                  ? setReplyTo(null)
                  : setReplyTo(comment)
              }
              className="hover:text-gray-900 font-semibold"
            >
              Reply
            </button>

            {/* Edit / Delete Menu */}
            {isMine(comment) && editingId !== comment.id && (
              <div className="relative">
                <button
                  onClick={() => setMenu((v) => !v)}
                  className="flex items-center gap-1"
                >
                  <MoreHorizontal className="w-3 h-3" /> More
                </button>

                {menu && (
                  <div className="absolute bg-white shadow-md rounded-md p-2 mt-1 z-20 w-24 text-xs">
                    <button
                      onClick={() => {
                        setEditingId(comment.id);
                        setEditingText(comment.comment);
                        setMenu(false);
                      }}
                      className="block w-full text-left px-2 py-1 hover:bg-gray-100"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => {
                        deleteComment(comment.id);
                        setMenu(false);
                      }}
                      className="block w-full text-left px-2 py-1 hover:bg-gray-100 text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Replies */}
        {replies.length > 0 && (
          <div className="ml-4 pl-4 mt-3 border-l border-gray-200 space-y-4">
            {replies.map((reply: any) => (
              <CommentRow
                key={reply.id}
                comment={reply}
                replies={[]}
                isMine={isMine}
                isAuthor={isAuthor}
                initials={initials}
                formatTime={formatTime}
                replyTo={replyTo}
                setReplyTo={setReplyTo}
                editingId={editingId}
                setEditingId={setEditingId}
                editingText={editingText}
                setEditingText={setEditingText}
                saveEdit={saveEdit}
                deleteComment={deleteComment}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
