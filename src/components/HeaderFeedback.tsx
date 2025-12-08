import { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

import {
  addFeedback,
  deleteFeedback,
  editFeedback,
  getFeedback,
} from "../lib/feedback";

import {
  MessageCircle,
  Send,
  Smile,
  MoreHorizontal,
  Loader2,
} from "lucide-react";

/* -------------------------------------------------------
   FEEDBACK TYPE
---------------------------------------------------------- */
interface FeedbackItem {
  id: number;
  user_id: string;
  user_name: string;
  message: string;
  created_at: string;
  is_deleted: boolean;
}

export function HeaderFeedback() {
  const { user } = useAuth();

  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [newMsg, setNewMsg] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState<string>("");

  const bottomRef = useRef<HTMLDivElement | null>(null);

  /* Auto-scroll */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [feedback]);

  /* Load + realtime */
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const data = await getFeedback();
      if (mounted) {
        setFeedback(data as FeedbackItem[]);
        setLoading(false);
      }
    };

    load();

    const channel = supabase
      .channel("global-feedback")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "global_feedback",
        },
        (payload) => {
          setFeedback((prev) => {
            let copy = [...prev];

            if (payload.eventType === "INSERT") {
              copy.unshift(payload.new as FeedbackItem);
            } else if (payload.eventType === "UPDATE") {
              const idx = copy.findIndex((c) => c.id === payload.new.id);
              if (idx !== -1) copy[idx] = payload.new as FeedbackItem;
            } else if (payload.eventType === "DELETE") {
              copy = copy.filter((c) => c.id !== payload.old.id);
            }

            return copy;
          });
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  /* Send message */
  const handleSend = async () => {
    if (!user || !newMsg.trim()) return;

    setSending(true);

    await addFeedback({
      userId: user.id,
      userName: user.user_metadata?.full_name ?? user.email ?? "Unknown User",
      message: newMsg.trim(),
    });

    setNewMsg("");
    setSending(false);
  };

  /* Start edit */
  const startEdit = (fb: FeedbackItem) => {
    setEditingId(fb.id);
    setEditingText(fb.message);
  };

  /* Save edit */
  const saveEdit = async () => {
    if (!editingText.trim() || editingId === null) return;

    await editFeedback(editingId, editingText.trim());
    setEditingId(null);
    setEditingText("");
  };

  return (
    <div className="relative border border-indigo-200 bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl p-4 mt-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <MessageCircle className="w-5 h-5 text-indigo-600" />
        <h3 className="text-sm font-bold text-gray-700">Public Feedback</h3>
        <span className="text-xs text-gray-500">({feedback.length})</span>
      </div>

      {/* List */}
      <div className="max-h-60 overflow-y-auto space-y-4 pr-2">
        {loading && (
          <div className="flex items-center justify-center py-6 text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Loading feedback…
          </div>
        )}

        {feedback.map((fb) => (
          <div
            key={fb.id}
            className="flex items-start gap-2 group bg-indigo-50/30 p-2 rounded-xl"
          >
            {/* Avatar */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 p-[2px]">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-xs text-indigo-600">
                {fb.user_name?.charAt(0).toUpperCase()}
              </div>
            </div>

            {/* Text + Actions */}
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">
                {fb.user_name}
              </p>

              {/* EDIT MODE */}
              {editingId === fb.id ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="flex-1 px-2 py-1 border rounded-md text-sm"
                  />
                  <button
                    onClick={saveEdit}
                    className="text-indigo-600 text-xs font-semibold"
                  >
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
                <p className="text-gray-700 text-sm leading-snug">
                  {fb.is_deleted ? (
                    <span className="italic text-sm text-gray-400">
                      (deleted)
                    </span>
                  ) : (
                    fb.message
                  )}
                </p>
              )}

              <p className="text-[11px] text-gray-400 mt-1">
                {new Date(fb.created_at).toLocaleTimeString()}
              </p>
            </div>

            {/* Action menu */}
            {user?.id === fb.user_id && !fb.is_deleted && (
              <div className="relative">
                <button className="opacity-0 group-hover:opacity-100 transition">
                  <MoreHorizontal className="w-5 h-5 text-gray-500" />
                </button>

                <div className="absolute right-0 mt-1 bg-white border shadow rounded-md text-sm p-1">
                  <button
                    onClick={() => startEdit(fb)}
                    className="block px-3 py-1 hover:bg-gray-100 w-full text-left"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteFeedback(fb.id)}
                    className="block px-3 py-1 hover:bg-red-50 text-red-500 w-full text-left"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        <div ref={bottomRef}></div>
      </div>

      {/* Input bar */}
      {user ? (
        <div className="flex items-center gap-2 mt-3 border-t pt-3">
          <div className="flex items-center bg-gray-50 border rounded-full px-3 py-1.5 flex-1">
            <input
              value={newMsg}
              onChange={(e) => setNewMsg(e.target.value)}
              placeholder="Write feedback..."
              className="flex-1 bg-transparent outline-none text-sm"
            />
            <Smile className="w-4 h-4 text-gray-400" />
          </div>

          <button
            onClick={handleSend}
            disabled={!newMsg.trim() || sending}
            className="px-3 py-1.5 rounded-full bg-indigo-600 text-white text-xs shadow hover:bg-indigo-700"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      ) : (
        <p className="text-xs text-gray-400 mt-3">Login to write feedback ❤️</p>
      )}
    </div>
  );
}
