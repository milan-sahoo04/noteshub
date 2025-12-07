import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BookOpen, Upload, LogOut, User, Menu, X } from "lucide-react";

export function Header() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <header
      className="
        sticky top-0 z-40 
        bg-white/80 backdrop-blur-xl 
        border-b border-indigo-100
        shadow-[0_4px_20px_-4px_rgba(99,102,241,0.15)]
      "
    >
      {/* 🔥 SMALL BEAUTIFUL TEXT (NO BANNER) */}
      <p
        className="
          text-center text-sm font-extrabold tracking-wide py-1
          bg-clip-text text-transparent 
          bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500
          animate-softGlow
        "
      >
        ✦ Created by Milan ✦
      </p>

      {/* NAVBAR */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* LOGO */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-3 group"
        >
          <div
            className="
              p-2 rounded-xl bg-indigo-600 text-white 
              shadow-lg shadow-indigo-400/40
              transition-transform group-hover:scale-110
            "
          >
            <BookOpen className="w-6 h-6" />
          </div>

          <span
            className="
              text-2xl font-extrabold tracking-tight 
              bg-gradient-to-r from-indigo-600 to-purple-600 
              bg-clip-text text-transparent
            "
          >
            NotesHub
          </span>
        </button>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <button
                onClick={() => navigate("/upload")}
                className="
                  flex items-center gap-2 
                  bg-gradient-to-r from-indigo-600 to-purple-600 
                  text-white px-5 py-2.5 rounded-xl font-semibold 
                  shadow-lg shadow-indigo-400/30
                  hover:scale-[1.03] transition-all
                "
              >
                <Upload className="w-4 h-4" />
                Upload
              </button>

              <button
                onClick={() => navigate("/profile")}
                className="
                  p-2 rounded-full text-gray-600 
                  hover:text-indigo-600 hover:bg-indigo-50 transition
                "
              >
                <User className="w-6 h-6" />
              </button>

              <button
                onClick={handleSignOut}
                className="
                  p-2 rounded-full text-gray-600 
                  hover:text-red-600 hover:bg-red-50 transition
                "
              >
                <LogOut className="w-6 h-6" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate("/login")}
                className="
                  text-gray-700 font-medium px-4 py-2 rounded-lg 
                  hover:bg-indigo-50 hover:text-indigo-700 transition
                "
              >
                Sign In
              </button>

              <button
                onClick={() => navigate("/register")}
                className="
                  bg-gradient-to-r from-indigo-600 to-purple-600 
                  text-white px-5 py-2.5 rounded-xl 
                  shadow-lg hover:scale-[1.03] transition
                "
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-gray-200/60 transition"
        >
          {mobileOpen ? (
            <X className="w-7 h-7 text-indigo-700" />
          ) : (
            <Menu className="w-7 h-7 text-indigo-700" />
          )}
        </button>
      </nav>

      {/* MOBILE MENU */}
      {mobileOpen && (
        <div
          className="
            md:hidden bg-white/95 backdrop-blur-xl 
            border-t border-indigo-100 shadow-xl animate-slideDown
          "
        >
          <div className="flex flex-col p-4 gap-4">
            {user ? (
              <>
                <button
                  onClick={() => {
                    navigate("/upload");
                    setMobileOpen(false);
                  }}
                  className="
                    flex items-center gap-3 bg-gradient-to-r 
                    from-indigo-600 to-purple-600 text-white 
                    px-5 py-3 rounded-xl shadow-lg
                    hover:scale-[1.02] transition
                  "
                >
                  <Upload className="w-5 h-5" />
                  Upload
                </button>

                <button
                  onClick={() => {
                    navigate("/profile");
                    setMobileOpen(false);
                  }}
                  className="
                    flex items-center gap-3 text-gray-700 
                    px-3 py-3 rounded-lg hover:bg-indigo-50 transition
                  "
                >
                  <User className="w-5 h-5" />
                  Profile
                </button>

                <button
                  onClick={() => {
                    handleSignOut();
                    setMobileOpen(false);
                  }}
                  className="
                    flex items-center gap-3 text-red-600 
                    px-3 py-3 rounded-lg hover:bg-red-50 transition
                  "
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    navigate("/login");
                    setMobileOpen(false);
                  }}
                  className="
                    text-gray-700 font-medium px-3 py-3 
                    rounded-lg hover:bg-indigo-50 transition
                  "
                >
                  Sign In
                </button>

                <button
                  onClick={() => {
                    navigate("/register");
                    setMobileOpen(false);
                  }}
                  className="
                    bg-gradient-to-r from-indigo-600 to-purple-600 
                    text-white px-5 py-3 rounded-xl shadow-lg
                    hover:scale-[1.02] transition
                  "
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ANIMATIONS */}
      <style>{`
        @keyframes softGlow {
          0%   { opacity: 0.7; text-shadow: 0 0 4px rgba(157, 78, 221, 0.4); }
          50%  { opacity: 1;   text-shadow: 0 0 12px rgba(221, 160, 221, 0.9); }
          100% { opacity: 0.7; text-shadow: 0 0 4px rgba(157, 78, 221, 0.4); }
        }
        .animate-softGlow {
          animation: softGlow 2.8s ease-in-out infinite;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-slideDown {
          animation: slideDown .25s ease-out;
        }
      `}</style>
    </header>
  );
}
