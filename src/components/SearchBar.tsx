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
  const [sortOpen, setSortOpen] = useState(false);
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
    <div className="space-y-3 sticky top-20 z-30 bg-white/80 backdrop-blur-xl p-3 rounded-xl border border-indigo-100 shadow">
      {/* TOP BAR */}
      <div className="flex flex-col sm:flex-row gap-2">
        {/* SEARCH */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="
              w-full pl-10 pr-3 py-2 rounded-lg bg-white 
              border border-gray-200 text-gray-800 text-sm
              shadow-sm focus:ring-2 focus:ring-indigo-500
            "
          />
        </div>

        {/* FILTER BUTTON */}
        <button
          onClick={() => setShowFilters((prev) => !prev)}
          className={`
            px-4 py-2 rounded-lg flex items-center gap-1 text-sm font-semibold
            shadow border transition
            ${
              filterActive
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100 border-gray-300"
            }
          `}
        >
          <Filter className="w-4 h-4" />
          Filter
        </button>

        {/* SORT BUTTON */}
        <div className="relative">
          <button
            onClick={() => setSortOpen((p) => !p)}
            className="
              px-4 py-2 rounded-lg flex items-center gap-1 
              bg-white text-gray-700 border border-gray-300 text-sm
              hover:bg-gray-100 shadow
            "
          >
            <SortAsc className="w-4 h-4 text-indigo-600" />
            Sort
            <ChevronDown className="w-3 h-3" />
          </button>

          {/* SORT DROPDOWN */}
          {sortOpen && (
            <div
              className="
              absolute right-0 mt-1 w-44 bg-white border shadow-lg 
              rounded-lg p-1 z-40 animate-fadeIn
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
                    setSortOpen(false);
                  }}
                  className={`
                    w-full text-left px-3 py-2 text-sm rounded-md transition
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
        <div className="bg-white border rounded-lg p-4 space-y-6 shadow animate-slideDownSmall">
          {/* SUBJECTS */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2 text-sm">
              Subject
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {SUBJECTS.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    const val = subject === s ? "" : s;
                    setSubject(val);
                    onFilterSubject(val);
                  }}
                  className={`
                    px-3 py-1.5 rounded-md text-sm transition
                    ${
                      subject === s
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 hover:bg-indigo-50 text-gray-700"
                    }
                  `}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* COURSES */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2 text-sm">Course</h3>

            <div className="grid grid-cols-2 gap-2">
              {COURSES.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    const val = course === c ? "" : c;
                    setCourse(val);
                    onFilterCourse(val);
                  }}
                  className={`
                    px-3 py-1.5 rounded-md text-sm transition
                    ${
                      course === c
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 hover:bg-indigo-50 text-gray-700"
                    }
                  `}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* RESET */}
          {filterActive && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-red-600 font-semibold text-sm"
            >
              <X className="w-4 h-4" />
              Clear All Filters
            </button>
          )}
        </div>
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn .2s ease-out; }

        @keyframes slideDownSmall {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideDownSmall { animation: slideDownSmall .2s ease-out; }
      `}</style>
    </div>
  );
}
