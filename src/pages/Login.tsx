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
    <div className="relative min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 overflow-hidden">
      {/* Center Glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-white/10 blur-3xl"></div>

      {/* Login Card */}
      <div className="relative z-10 bg-white/20 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl max-w-md w-full border border-white/40 animate-fadeIn">
        {/* Title */}
        <h1 className="text-4xl font-extrabold mb-8 text-center bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent drop-shadow-lg">
          Welcome Back 👋
        </h1>

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 border border-red-400 text-red-200 p-3 rounded-lg mb-4 text-sm font-medium animate-shake">
            {error}
          </div>
        )}

        {/* Google Login */}
        <button
          className="w-full flex items-center justify-center gap-3 bg-white/80 border border-gray-300 p-3 rounded-xl shadow hover:bg-white transition-all mb-6"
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
          <span className="font-semibold text-gray-700">
            {googleLoading ? "Signing in..." : "Continue with Google"}
          </span>
        </button>

        {/* Divider */}
        <div className="flex items-center my-4">
          <div className="flex-1 h-px bg-gray-300/40"></div>
          <span className="px-4 text-gray-200 text-sm">OR</span>
          <div className="flex-1 h-px bg-gray-300/40"></div>
        </div>

        {/* Email Login */}
        <form onSubmit={handleEmailLogin} className="space-y-4">
          <input
            type="email"
            required
            autoComplete="email" // <-- enables autofill
            placeholder="Email address"
            className="w-full border border-white/40 px-4 py-3 rounded-xl bg-white/30 text-white placeholder-white/70 shadow focus:ring-2 focus:ring-white focus:border-white transition"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            required
            autoComplete="current-password" // <-- enables autofill
            placeholder="Password"
            className="w-full border border-white/40 px-4 py-3 rounded-xl bg-white/30 text-white placeholder-white/70 shadow focus:ring-2 focus:ring-white focus:border-white transition"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            className="w-full bg-white/90 text-indigo-700 font-bold py-3 rounded-xl text-lg shadow-xl hover:bg-white transition flex justify-center gap-2"
            disabled={loading}
          >
            {loading && <Loader2 className="animate-spin w-5 h-5" />}
            Login
          </button>
        </form>

        {/* Register */}
        <p className="text-center mt-6 text-sm text-white/80">
          Don’t have an account?{" "}
          <button
            className="text-white font-semibold underline"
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
        .animate-fadeIn { animation: fadeIn .7s ease-out; }

        @keyframes shake {
          10%, 90% { transform: translateX(-1px); }
          20%, 80% { transform: translateX(2px); }
          30%, 50%, 70% { transform: translateX(-4px); }
          40%, 60% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.4s; }
      `}</style>
    </div>
  );
}
