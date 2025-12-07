import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

export function Login() {
  const navigate = useNavigate();
  const { signIn, googleSignIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await signIn(email, password);
      navigate("/");
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError("");

    try {
      await googleSignIn();
    } catch {
      setError("Google login failed");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-white to-purple-100 overflow-hidden">
      {/* 🔥 Animated "Created by Milan" at Top */}
      <div className="absolute top-6 w-full flex justify-center animate-fadeInSlow">
        <h1 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-transparent bg-clip-text drop-shadow-md animate-glow">
          ✦ Created by Milan ✦
        </h1>
      </div>

      {/* LOGIN CARD */}
      <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl max-w-md w-full animate-fadeIn border border-white/40">
        {/* Title */}
        <h1 className="text-4xl font-extrabold mb-6 text-center bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Welcome Back
        </h1>

        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm font-medium animate-shake">
            {error}
          </div>
        )}

        {/* Google Login */}
        <button
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 p-3 rounded-xl shadow-sm hover:bg-gray-100 transition-all mb-6"
          disabled={googleLoading}
          onClick={handleGoogleLogin}
        >
          {googleLoading ? (
            <Loader2 className="animate-spin w-5 h-5 text-indigo-600" />
          ) : (
            <img
              src="https://developers.google.com/identity/images/g-logo.png"
              className="w-5"
            />
          )}
          <span className="font-medium">
            {googleLoading ? "Signing in..." : "Continue with Google"}
          </span>
        </button>

        {/* Divider */}
        <div className="flex items-center my-4">
          <div className="flex-1 h-px bg-gray-300"></div>
          <span className="px-4 text-gray-500 text-sm">OR</span>
          <div className="flex-1 h-px bg-gray-300"></div>
        </div>

        {/* Email Form */}
        <form onSubmit={handleEmailLogin} className="space-y-4">
          <input
            type="email"
            required
            placeholder="Email address"
            className="w-full border px-4 py-3 rounded-xl bg-white/70 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            required
            placeholder="Password"
            className="w-full border px-4 py-3 rounded-xl bg-white/70 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-semibold text-lg shadow-md hover:shadow-lg transition flex justify-center gap-2"
            disabled={loading}
          >
            {loading && <Loader2 className="animate-spin w-5 h-5" />}
            Login
          </button>
        </form>

        {/* Register Link */}
        <p className="text-center mt-6 text-sm text-gray-600">
          Don’t have an account?{" "}
          <button
            className="text-indigo-600 font-semibold hover:underline"
            onClick={() => navigate("/register")}
          >
            Sign Up
          </button>
        </p>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from {opacity: 0; transform: translateY(20px);}
          to {opacity: 1; transform: translateY(0);}
        }
        .animate-fadeIn { animation: fadeIn .6s ease-out; }

        @keyframes fadeInSlow {
          from {opacity: 0; transform: translateY(-10px);}
          to {opacity: 1; transform: translateY(0);}
        }
        .animate-fadeInSlow { animation: fadeInSlow 1.2s ease-out; }

        @keyframes shake {
          10%, 90% { transform: translateX(-1px); }
          20%, 80% { transform: translateX(2px); }
          30%, 50%, 70% { transform: translateX(-4px); }
          40%, 60% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.4s; }

        @keyframes glowPulse {
          0% { text-shadow: 0 0 6px rgba(139,92,246,0.5); }
          50% { text-shadow: 0 0 18px rgba(99,102,241,0.8); }
          100% { text-shadow: 0 0 6px rgba(139,92,246,0.5); }
        }
        .animate-glow {
          animation: glowPulse 2.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
