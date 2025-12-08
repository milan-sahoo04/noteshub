import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Eye, Star, ScrollText, MessageCircle } from "lucide-react";
import type { Note } from "../types";
import { supabase } from "../lib/supabase";

interface NoteCardProps {
  note: Note;
}

export function NoteCard({ note }: NoteCardProps) {
  const navigate = useNavigate();
  const [commentCount, setCommentCount] = useState(0);

  // Format date
  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return isNaN(d.getTime())
      ? "Invalid Date"
      : d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
  };

  /* ---------------------------------------------------------
     LOAD COMMENT COUNT + REALTIME UPDATE
  ------------------------------------------------------------ */
  useEffect(() => {
    const loadCount = async () => {
      const { count } = await supabase
        .from("note_comments")
        .select("*", { head: true, count: "exact" })
        .eq("note_id", note.id)
        .eq("is_deleted", false);

      setCommentCount(count || 0);
    };

    loadCount();

    const channel = supabase
      .channel(`note-comments-${note.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "note_comments",
          filter: `note_id=eq.${note.id}`,
        },
        () => loadCount()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [note.id]);

  /* ---------------------------------------------------------
     CARD UI
  ------------------------------------------------------------ */
  return (
    <div
      onClick={() => navigate(`/note/${note.id}`)}
      className="
        group cursor-pointer 
        bg-white/70 backdrop-blur-xl
        rounded-3xl border border-indigo-100/40 
        shadow-[0_4px_24px_-6px_rgba(99,102,241,0.25)]
        hover:shadow-[0_8px_32px_-6px_rgba(99,102,241,0.35)]
        transition-all duration-300
        hover:-translate-y-1 hover:scale-[1.02]
        overflow-hidden
      "
    >
      {/* HEADER GRADIENT */}
      <div
        className="
          relative h-40 p-4 
          bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500
          overflow-hidden
        "
      >
        <div
          className="
            absolute top-0 right-0 w-28 h-28 
            bg-white/15 rounded-full blur-xl
            transition-all duration-500 
            group-hover:scale-150 group-hover:opacity-60
          "
        />

        <div
          className="
            absolute bottom-0 left-0 w-24 h-24 
            bg-white/10 rounded-full blur-lg
            transition-all duration-500 
            group-hover:scale-125
          "
        />

        {/* CENTER ICON */}
        <div className="relative z-10 flex items-center justify-center h-full">
          <ScrollText
            className="
              w-16 h-16 text-white/95 
              group-hover:scale-110 group-hover:rotate-3
              transition-all duration-300
            "
          />
        </div>
      </div>

      {/* CONTENT */}
      <div className="p-5 space-y-3">
        {/* TITLE */}
        <h3
          className="
            font-extrabold text-[1.25rem] text-gray-900
            leading-tight line-clamp-2
            tracking-tight
            transition-all duration-300
            group-hover:text-indigo-700
          "
        >
          {note.title}
        </h3>

        {/* DESCRIPTION */}
        <p className="text-sm text-gray-600 line-clamp-2">
          {note.description || "No description available"}
        </p>

        {/* TAGS */}
        <div className="flex flex-wrap gap-2 mt-2">
          <span
            className="
              inline-flex items-center text-xs font-semibold
              bg-indigo-100/70 text-indigo-700 
              px-3 py-1 rounded-full shadow-sm
            "
          >
            {note.subject}
          </span>

          {note.course && (
            <span
              className="
                inline-flex items-center text-xs font-semibold
                bg-blue-100/70 text-blue-700
                px-3 py-1 rounded-full shadow-sm
              "
            >
              {note.course}
            </span>
          )}
        </div>

        {/* ⭐ UPLOADER NAME */}
        <p className="text-xs font-semibold text-gray-700 mt-1">
          Uploaded by{" "}
          <span className="text-indigo-600">
            {note.uploader_name || "Unknown"}
          </span>
        </p>

        {/* STATS */}
        <div
          className="
            flex items-center justify-between
            text-xs sm:text-sm text-gray-600
            pt-4 mt-4 border-t border-gray-200
          "
        >
          {/* VIEWS */}
          <div className="flex items-center gap-1.5 hover:text-gray-800 transition">
            <Eye className="w-4 h-4 text-indigo-500" />
            <span className="font-medium">{note.views}</span>
          </div>

          {/* DOWNLOADS */}
          <div className="flex items-center gap-1.5 hover:text-gray-800 transition">
            <Download className="w-4 h-4 text-indigo-500" />
            <span className="font-medium">{note.downloads}</span>
          </div>

          {/* ⭐ RATING */}
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="font-semibold">
              {note.average_rating?.toFixed(1) || "N/A"}
            </span>
          </div>

          {/* COMMENTS */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/note/${note.id}#comments`);
            }}
            className="
              flex items-center gap-1.5 font-medium
              hover:text-indigo-600 transition
            "
          >
            <MessageCircle className="w-4 h-4 text-indigo-500" />
            <span>{commentCount}</span>
          </div>

          {/* DATE */}
          <span className="text-gray-400 font-medium">
            {formatDate(note.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
}
