import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

import { Header } from "../components/Header";
import { NoteCard } from "../components/NoteCard";
import { SearchBar } from "../components/SearchBar";
import { useNotes } from "../hooks/useNotes";
import type { Note } from "../types";

/* ---------------------------------------------------------
   Skeleton Loader
------------------------------------------------------------ */
function NoteCardSkeleton() {
  return (
    <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-md border border-gray-200 p-5 animate-pulse h-64">
      <div className="h-24 bg-gray-200 rounded-xl mb-4"></div>

      <div className="space-y-3">
        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-full"></div>

        <div className="flex gap-3 pt-3">
          <div className="h-4 bg-gray-200 rounded-full w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded-full w-1/4"></div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Home Page
------------------------------------------------------------ */
export function Home() {
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [course, setCourse] = useState("");
  const [sort, setSort] = useState("");

  const location = useLocation();

  const { notes, loading, error, refresh } = useNotes({
    search,
    subject,
    course,
    sort,
  }) as {
    notes: Note[];
    loading: boolean;
    error: string | null;
    refresh: () => void;
  };

  const skeletonCount = 6;

  // ⭐ Refresh after delete
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    if (params.get("deleted") === "true") {
      refresh();
      window.history.replaceState({}, "", "/");
    }
  }, [location.search]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-100">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* ---------------------------------------------------------
           HERO SECTION
        ------------------------------------------------------------ */}
        <section className="pt-20 pb-12 text-center animate-fadeInSlow">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-snug">
            Discover, Learn & Share
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-transparent bg-clip-text">
              {" "}
              Notes Effortlessly
            </span>
          </h1>

          <p className="mt-4 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
            Access community-powered study materials and boost your productivity
            🚀
          </p>
        </section>

        {/* ---------------------------------------------------------
           Search Bar
        ------------------------------------------------------------ */}
        <div className="mb-14">
          <SearchBar
            onSearch={setSearch}
            onFilterSubject={setSubject}
            onFilterCourse={setCourse}
            onSort={setSort}
          />
        </div>

        {/* ---------------------------------------------------------
           Error Message
        ------------------------------------------------------------ */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium shadow-md animate-fadeIn">
            Failed to load notes: {error}
          </div>
        )}

        {/* ---------------------------------------------------------
           Notes Grid
        ------------------------------------------------------------ */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-fadeIn">
          {loading
            ? Array.from({ length: skeletonCount }).map((_, i) => (
                <NoteCardSkeleton key={i} />
              ))
            : notes.length > 0
              ? notes.map((note) => <NoteCard key={note.id} note={note} />)
              : null}
        </div>

        {/* ---------------------------------------------------------
           Empty State
        ------------------------------------------------------------ */}
        {!loading && notes.length === 0 && (
          <div className="mt-24 text-center animate-fadeInSlow">
            <div className="mx-auto w-24 h-24 flex items-center justify-center bg-indigo-100 rounded-full shadow-inner">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 text-indigo-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.172 16.172A4 4 0 0112 15a4 4 0 012.828 1.172M18.828 10.828A4 4 0 1012 15m0 6a9 9 0 110-18 9 9 0 010 18z"
                />
              </svg>
            </div>

            <h3 className="mt-6 text-3xl font-bold text-gray-800">
              No Notes Found
            </h3>

            <p className="mt-2 text-gray-500">
              Try adjusting filters or search terms.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setSubject("");
                setCourse("");
                setSort("");
                refresh();
              }}
              className="mt-8 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:bg-indigo-700 transition"
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      {/* ---------------------------------------------------------
         Animations
      ------------------------------------------------------------ */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeInSlow {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fadeIn { animation: fadeIn .5s ease-out forwards; }
        .animate-fadeInSlow { animation: fadeInSlow .7s ease-out forwards; }
      `}</style>
    </div>
  );
}
