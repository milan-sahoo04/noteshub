import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BookOpen, Upload, LogOut, User } from "lucide-react";

export function Header() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <header
      className="
        sticky top-0 z-50
        bg-white/90 backdrop-blur-xl
        border-b border-indigo-100
        shadow-[0_4px_14px_-4px_rgba(99,102,241,0.15)]
      "
    >
      {/* Creator Badge */}
      <p
        className="
          text-center text-xs font-semibold tracking-wide py-1
          bg-clip-text text-transparent 
          bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500
        "
      >
        ✦ Created by Milan ✦
      </p>

      {/* NAV BAR */}
      <nav className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* LOGO */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 group"
        >
          <div
            className="
              p-2 rounded-xl bg-indigo-600 text-white 
              shadow-md transition-transform group-hover:scale-110
            "
          >
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          <span
            className="
              text-xl sm:text-2xl font-extrabold tracking-tight 
              bg-gradient-to-r from-indigo-600 to-purple-600 
              bg-clip-text text-transparent
            "
          >
            NotesHub
          </span>
        </button>

        {/* RIGHT SECTION — always visible on mobile */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Upload */}
          {user && (
            <button
              onClick={() => navigate("/upload")}
              className="
                hidden sm:flex items-center gap-2 
                bg-gradient-to-r from-indigo-600 to-purple-600 
                text-white px-4 py-2 rounded-xl font-semibold shadow-md
                hover:scale-[1.03] transition
              "
            >
              <Upload className="w-4 h-4" /> Upload
            </button>
          )}

          {/* Upload ICON ONLY for Mobile */}
          {user && (
            <button
              onClick={() => navigate("/upload")}
              className="
                sm:hidden p-2 rounded-lg bg-indigo-600 text-white shadow-md
                hover:scale-110 transition
              "
            >
              <Upload className="w-5 h-5" />
            </button>
          )}

          {/* Profile */}
          {user ? (
            <button
              onClick={() => navigate("/profile")}
              className="
                p-2 rounded-full text-gray-600 
                hover:text-indigo-600 hover:bg-indigo-50 transition
              "
            >
              <User className="w-6 h-6" />
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate("/login")}
                className="text-gray-700 px-3 py-1.5 text-sm rounded-lg hover:bg-indigo-50 transition"
              >
                Sign In
              </button>

              <button
                onClick={() => navigate("/register")}
                className="
                  bg-gradient-to-r from-indigo-600 to-purple-600 
                  text-white px-4 py-2 rounded-lg shadow-md text-sm
                "
              >
                Sign Up
              </button>
            </>
          )}

          {/* Logout */}
          {user && (
            <button
              onClick={handleSignOut}
              className="
                p-2 rounded-full text-gray-600 
                hover:text-red-600 hover:bg-red-50 transition
              "
            >
              <LogOut className="w-6 h-6" />
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
