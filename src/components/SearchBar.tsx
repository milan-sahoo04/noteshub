import { Search, Filter, X, ChevronDown, SortAsc } from "lucide-react";
import { useState, useMemo, useEffect } from "react";

interface SearchBarProps {
  onSearch: (search: string) => void;
  onFilterSubject: (subject: string) => void;
  onFilterCourse: (course: string) => void;
  onSort: (sort: string) => void;
}

const SUBJECTS = ["OS", "DBMS", "CNUP", "TES", "JAVA", "FSWD"];

const COURSES = ["Semester 1", "Semester 2", "Semester 3", "Semester 4"];

// Debounce hook
function useDebounce(value: string, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value]);

  return debounced;
}

export function SearchBar({
  onSearch,
  onFilterSubject,
  onFilterCourse,
  onSort,
}: SearchBarProps) {
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [subject, setSubject] = useState("");
  const [course, setCourse] = useState("");
  const [sortType, setSortType] = useState("");

  const debounced = useDebounce(search);

  useEffect(() => {
    onSearch(debounced);
  }, [debounced]);

  const filterActive = useMemo(
    () => subject !== "" || course !== "",
    [subject, course]
  );

  const resetFilters = () => {
    setSubject("");
    setCourse("");
    setSortType("");
    onFilterSubject("");
    onFilterCourse("");
    onSort("");
  };

  return (
    <div className="space-y-4 sticky top-20 z-30 bg-gradient-to-r from-indigo-50/70 to-purple-50/70 backdrop-blur-xl p-4 rounded-2xl border border-indigo-100/50 shadow-lg">
      {/* TOP BAR */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* SEARCH BOX */}
        <div className="relative flex-1 rounded-xl shadow-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes, subjects, courses..."
            className="
              w-full pl-12 pr-4 py-3 rounded-xl
              bg-white/70 border border-gray-200
              shadow-sm text-gray-800
              focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
              transition-all
            "
          />
        </div>

        {/* FILTER BUTTON */}
        <button
          onClick={() => setShowFilters((prev) => !prev)}
          className={`
            px-5 py-3 rounded-xl font-semibold flex items-center gap-2
            shadow-md transition-all
            ${
              filterActive
                ? "bg-indigo-600 text-white hover:bg-indigo-700"
                : "bg-white/80 border border-gray-300 text-gray-700 hover:bg-gray-100"
            }
          `}
        >
          <Filter className="w-5 h-5" />
          Filters
        </button>

        {/* SORT BUTTON */}
        <div className="relative">
          <button
            onClick={() => setSortType((prev) => (prev ? "" : "views_desc"))}
            className="
              px-5 py-3 rounded-xl font-semibold flex items-center gap-2
              bg-white/80 border border-gray-300 shadow-md
              hover:bg-gray-100 transition-all
            "
          >
            <SortAsc className="w-5 h-5 text-indigo-600" />
            Sort
            <ChevronDown className="w-4 h-4" />
          </button>

          {/* SORT DROPDOWN */}
          {sortType && (
            <div
              className="
                absolute right-0 mt-2 w-60 bg-white border shadow-xl 
                rounded-xl p-2 animate-fadeIn space-y-1 z-40
              "
            >
              {[
                { key: "views_desc", label: "Most Viewed" },
                { key: "downloads_desc", label: "Most Downloaded" },
                { key: "rating_desc", label: "Highest Rated" },
                { key: "date_desc", label: "Newest First" },
                { key: "date_asc", label: "Oldest First" },
              ].map((s) => (
                <button
                  key={s.key}
                  onClick={() => {
                    setSortType(s.key);
                    onSort(s.key);
                  }}
                  className={`
                    w-full text-left px-3 py-2 rounded-lg transition
                    ${
                      sortType === s.key
                        ? "bg-indigo-100 text-indigo-700 font-semibold"
                        : "hover:bg-gray-100"
                    }
                  `}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FILTER PANEL */}
      {showFilters && (
        <div className="bg-white/95 border shadow-xl rounded-xl p-6 space-y-8 animate-slideDown">
          {/* SUBJECT FILTERS */}
          <div>
            <h3 className="font-bold text-gray-900 mb-3 text-lg">Subject</h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SUBJECTS.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    const val = subject === s ? "" : s;
                    setSubject(val);
                    onFilterSubject(val);
                  }}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium transition
                    ${
                      subject === s
                        ? "bg-indigo-600 text-white shadow-md"
                        : "bg-gray-100 hover:bg-indigo-50"
                    }
                  `}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* COURSE FILTERS */}
          <div>
            <h3 className="font-bold text-gray-900 mb-3 text-lg">Course</h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {COURSES.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    const val = course === c ? "" : c;
                    setCourse(val);
                    onFilterCourse(val);
                  }}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium transition
                    ${
                      course === c
                        ? "bg-indigo-600 text-white shadow-md"
                        : "bg-gray-100 hover:bg-indigo-50"
                    }
                  `}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* CLEAR FILTER BUTTON */}
          {filterActive && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-2 text-red-600 font-semibold text-sm"
            >
              <X className="w-4 h-4" />
              Clear All Filters
            </button>
          )}
        </div>
      )}

      {/* ANIMATIONS */}
      <style>
        {`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.25s ease-out; }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideDown { animation: slideDown 0.3s ease-out; }
      `}
      </style>
    </div>
  );
}
