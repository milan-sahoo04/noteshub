import { useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { NoteCard } from "../components/NoteCard";
import { useAuth } from "../context/AuthContext";
import { useUserNotes } from "../hooks/useNotes";
import type { Note } from "../types";

import {
  User as UserIcon,
  FileText,
  TrendingUp,
  Download,
  PlusCircle,
} from "lucide-react";

// Skeleton Loader
function NoteCardSkeleton() {
  return (
    <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg border border-gray-200 p-5 animate-pulse h-64">
      <div className="h-28 bg-gray-200 rounded-xl mb-4"></div>
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-full"></div>
      </div>
    </div>
  );
}

export function Profile() {
  const navigate = useNavigate();
  const { user } = useAuth();

  if (!user) {
    setTimeout(() => navigate("/login"), 0);
    return null;
  }

  // ✅ FIXED TYPING
  const { notes, loading }: { notes: Note[]; loading: boolean } = useUserNotes(
    user.id
  );

  const totalViews = notes.reduce((sum, n) => sum + (n.views || 0), 0);
  const totalDownloads = notes.reduce((sum, n) => sum + (n.downloads || 0), 0);

  const format = (n: number) => n.toLocaleString();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Profile Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/40 animate-profile-fade">
          {/* Profile Header */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="w-28 h-28 bg-gradient-to-br from-indigo-200 to-purple-200 rounded-full border-4 border-white shadow-xl flex items-center justify-center">
              <UserIcon className="w-14 h-14 text-indigo-600" />
            </div>

            {/* User Info */}
            <div className="text-center sm:text-left">
              <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                {user.user_metadata?.full_name || "Your Profile"}
              </h1>

              <p className="text-lg text-gray-600 mt-1">{user.email}</p>

              <button
                onClick={() => navigate("/upload")}
                className="mt-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white 
                           px-6 py-2.5 rounded-xl font-semibold 
                           shadow-lg shadow-indigo-300/50 hover:scale-[1.03] transition 
                           flex items-center gap-2 mx-auto sm:mx-0"
              >
                <PlusCircle className="w-5 h-5" />
                Upload New Note
              </button>
            </div>
          </div>

          {/* Stats Section */}
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-10 p-6 
                          bg-white/80 backdrop-blur-xl border border-gray-200 
                          shadow-inner rounded-2xl"
          >
            <Stat
              label="Notes Uploaded"
              value={format(notes.length)}
              icon={<FileText className="text-indigo-600 w-6 h-6" />}
            />

            <Stat
              label="Total Views"
              value={format(totalViews)}
              icon={<TrendingUp className="text-green-600 w-6 h-6" />}
            />

            <Stat
              label="Total Downloads"
              value={format(totalDownloads)}
              icon={<Download className="text-blue-600 w-6 h-6" />}
            />
          </div>
        </div>

        {/* Notes Grid */}
        <h2 className="text-3xl font-bold text-gray-900 mt-14 mb-6 border-b pb-2">
          Your Uploaded Notes
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {Array.from({ length: 3 }).map((_, i) => (
              <NoteCardSkeleton key={i} />
            ))}
          </div>
        ) : notes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {notes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        ) : (
          <div
            className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-16 
                          text-center border border-dashed border-gray-300"
          >
            <FileText className="w-14 h-14 text-indigo-400 mx-auto mb-4" />
            <p className="text-xl text-gray-600 font-medium mb-6">
              You haven't uploaded any notes yet.
            </p>
            <button
              onClick={() => navigate("/upload")}
              className="bg-indigo-600 text-white px-8 py-3 rounded-full 
                         font-semibold shadow-lg hover:bg-indigo-700"
            >
              Upload Your First Note
            </button>
          </div>
        )}
      </main>

      {/* Animations */}
      <style>{`
        @keyframes profile-fade {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-profile-fade {
          animation: profile-fade .6s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

/* -------------------- STAT COMPONENT -------------------- */

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode; // ✅ FIXED TYPING
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex items-center justify-center gap-2 mb-1 text-gray-700">
        {icon}
        <span className="text-sm font-medium uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className="text-4xl font-extrabold text-gray-900">{value}</p>
    </div>
  );
}
