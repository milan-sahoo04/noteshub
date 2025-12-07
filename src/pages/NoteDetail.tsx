import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { useAuth } from "../context/AuthContext";
import type { Note } from "../types";
import { supabase } from "../lib/supabase";

import { Download, Star, Trash2, Loader, Tag, Pencil, Eye } from "lucide-react";

export function NoteDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userRating, setUserRating] = useState<number | null>(null);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = useMemo(
    () => (user && note ? user.id === note.uploaded_by : false),
    [user, note]
  );

  /* ------------------------------------------------------------------
    Load Note + Views + Ratings
  --------------------------------------------------------------------- */
  useEffect(() => {
    if (!id) return;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const { data, error } = await supabase
          .from("notes")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (error || !data) {
          setError("Note not found");
          return;
        }

        const typed = data as Note;

        // increment views
        const newViews = (typed.views || 0) + 1;
        await supabase.from("notes").update({ views: newViews }).eq("id", id);

        setNote({ ...typed, views: newViews });

        // load ratings
        const { data: ratings } = await supabase
          .from("note_ratings")
          .select("user_id, rating")
          .eq("note_id", id);

        if (ratings && ratings.length > 0) {
          const total = ratings.reduce((s, r) => s + r.rating, 0);
          setAverageRating(total / ratings.length);

          if (user) {
            const myRating = ratings.find((r) => r.user_id === user.id);
            if (myRating) setUserRating(myRating.rating);
          }
        } else {
          setAverageRating(0);
        }
      } catch {
        setError("Failed to load note");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, user]);

  /* ------------------------------------------------------------------
    Rate Note
  --------------------------------------------------------------------- */
  const handleRate = async (rating: number) => {
    if (!user || !note) return;

    const newRating = userRating === rating ? 0 : rating;

    if (userRating === rating && newRating === 0) {
      await supabase
        .from("note_ratings")
        .delete()
        .eq("note_id", note.id)
        .eq("user_id", user.id);

      setUserRating(null);
    } else if (newRating > 0) {
      await supabase.from("note_ratings").upsert(
        {
          note_id: note.id,
          user_id: user.id,
          rating: newRating,
        },
        { onConflict: "note_id,user_id" }
      );

      setUserRating(newRating);
    }

    // recalc avg
    const { data: ratings } = await supabase
      .from("note_ratings")
      .select("rating")
      .eq("note_id", note.id);

    if (ratings && ratings.length > 0) {
      const total = ratings.reduce((s, r) => s + r.rating, 0);
      setAverageRating(total / ratings.length);
    } else setAverageRating(0);
  };

  /* ------------------------------------------------------------------
    Download
  --------------------------------------------------------------------- */
  const handleDownload = async () => {
    if (!note) return;

    const newDownloads = (note.downloads || 0) + 1;
    await supabase
      .from("notes")
      .update({ downloads: newDownloads })
      .eq("id", note.id);

    setNote((prev) => (prev ? { ...prev, downloads: newDownloads } : prev));
    window.open(note.file_url, "_blank");
  };

  /* ------------------------------------------------------------------
    Delete
  --------------------------------------------------------------------- */
  const handleDelete = async () => {
    if (!note || !user || note.uploaded_by !== user.id) return;
    if (!window.confirm(`Delete "${note.title}" permanently?`)) return;

    setIsDeleting(true);

    try {
      if (note.storage_path) {
        await supabase.storage.from("notes").remove([note.storage_path]);
      }

      await supabase.from("notes").delete().eq("id", note.id);

      navigate("/?deleted=true");
    } catch {
      setError("Failed to delete note");
    } finally {
      setIsDeleting(false);
    }
  };

  /* ------------------------------------------------------------------
    Loading + Error UI
  --------------------------------------------------------------------- */
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );

  if (error || !note)
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="text-center mt-10 p-4 text-red-600 font-semibold text-xl">
          {error}
        </div>
      </div>
    );

  /* ------------------------------------------------------------------
    MAIN UI
  --------------------------------------------------------------------- */
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-10 animate-fadeIn">
        <div className="bg-white/90 backdrop-blur-lg p-10 rounded-3xl shadow-2xl border border-gray-100">
          {/* TOP HEADER */}
          <div className="flex justify-between items-start border-b pb-6 mb-6">
            <div>
              <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                {note.title}
              </h1>
              <p className="text-gray-600 mt-3 text-lg">{note.description}</p>
            </div>

            {isOwner && (
              <div className="flex gap-3">
                <button
                  onClick={() => navigate(`/edit/${note.id}`)}
                  className="p-3 bg-indigo-100 text-indigo-700 rounded-full hover:bg-indigo-200 shadow"
                >
                  <Pencil className="w-6 h-6" />
                </button>

                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="p-3 bg-red-100 text-red-600 rounded-full hover:bg-red-200 shadow"
                >
                  {isDeleting ? (
                    <Loader className="w-6 h-6 animate-spin" />
                  ) : (
                    <Trash2 className="w-6 h-6" />
                  )}
                </button>
              </div>
            )}
          </div>

          {/* STATS GRID */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 bg-indigo-50/40 border border-indigo-100 p-6 rounded-2xl mb-10">
            <Stat label="Subject" value={note.subject} icon={Tag} />
            {note.course && (
              <Stat label="Course" value={note.course} icon={Tag} />
            )}
            <Stat
              label="Rating"
              value={averageRating > 0 ? averageRating.toFixed(1) : "N/A"}
              icon={Star}
              iconColor="text-yellow-500"
            />
            <Stat label="Views" value={note.views} icon={Eye} />
            <Stat label="Downloads" value={note.downloads} icon={Download} />
          </div>

          {/* TAGS */}
          {note.tags?.length > 0 && (
            <div className="mb-10">
              <p className="text-lg font-bold mb-3 text-gray-800 flex items-center">
                <Tag className="w-5 h-5 mr-2 text-indigo-600" />
                Related Topics
              </p>

              <div className="flex flex-wrap gap-3">
                {note.tags.map((t) => (
                  <span
                    key={t}
                    className="px-4 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-sm border border-indigo-200 shadow-sm"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* RATING + DOWNLOAD */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 border-t pt-8">
            <Rating userRating={userRating} onRate={handleRate} />

            <button
              onClick={handleDownload}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 
                         text-white px-8 py-3 rounded-full font-bold 
                         shadow-xl shadow-indigo-300/40 hover:scale-105 
                         transition-transform"
            >
              <Download className="inline w-5 h-5 mr-2" />
              Download File
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-10">
            Uploaded by{" "}
            <span className="font-bold text-indigo-700">
              {note.uploader_name}
            </span>
          </p>
        </div>

        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeIn {
            animation: fadeIn .6s ease-out;
          }
        `}</style>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------
   UI Components
--------------------------------------------------------------------- */

function Stat({
  label,
  value,
  icon: Icon,
  iconColor = "text-indigo-500",
}: {
  label: string;
  value: string | number; // ✅ FIXED HERE
  icon: React.ComponentType<{ className?: string }>; // ✅ FIXED HERE
  iconColor?: string;
}) {
  return (
    <div className="text-center flex flex-col items-center">
      <div className="p-2 rounded-full bg-white shadow-sm mb-1">
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <p className="text-xs text-gray-600 font-semibold">{label}</p>
      <p className="text-xl font-extrabold text-gray-900">{value}</p>
    </div>
  );
}

function Rating({
  userRating,
  onRate,
}: {
  userRating: number | null;
  onRate: (rating: number) => void;
}) {
  return (
    <div>
      <p className="text-lg font-bold mb-2 text-gray-800">Your Rating</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((r) => (
          <button
            key={r}
            onClick={() => onRate(r)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`w-10 h-10 ${
                userRating && userRating >= r
                  ? "text-yellow-500 fill-yellow-500 drop-shadow"
                  : "text-gray-300 fill-gray-200"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
