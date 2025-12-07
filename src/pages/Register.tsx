import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BookOpen, Loader2, CheckCircle } from "lucide-react";

export function Register() {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password, fullName);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err: any) {
      let msg = err.message || "Registration failed.";

      if (msg.includes("already registered")) msg = "Email already exists.";
      if (msg.includes("invalid") || msg.includes("format"))
        msg = "Invalid email format.";

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  /* SUCCESS PAGE */
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
        <div className="bg-white/90 backdrop-blur-xl p-12 rounded-3xl shadow-2xl text-center animate-success-fade">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4 drop-shadow-lg" />
          <h2 className="text-3xl font-extrabold text-gray-900">
            Account Created!
          </h2>
          <p className="text-gray-600 mt-2">Redirecting to login…</p>
        </div>

        <style>{`
          @keyframes success-fade {
            from { opacity: 0; transform: scale(0.9); }
            to { opacity: 1; transform: scale(1); }
          }
          .animate-success-fade {
            animation: success-fade .5s ease-out forwards;
          }
        `}</style>
      </div>
    );
  }

  /* REGISTER FORM */
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center px-4 py-10">
      <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl max-w-md w-full border border-white/50 animate-form-fade">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-4 rounded-2xl shadow-lg mb-3">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
            Create Account
          </h1>
          <p className="text-gray-600 mt-1 text-sm">Join NotesHub today 🚀</p>
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 mb-4 bg-red-100/80 text-red-700 rounded-lg border border-red-200 text-sm font-medium shadow-sm">
            {error}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="text"
            placeholder="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="input-glass"
          />

          <input
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-glass"
          />

          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-glass"
          />

          <input
            type="password"
            placeholder="Confirm Password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input-glass"
          />

          <button disabled={loading} className="btn-primary-indigo">
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            {loading ? "Creating..." : "Sign Up"}
          </button>
        </form>

        {/* Already have account */}
        <p className="mt-6 text-center text-sm text-gray-700">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-indigo-600 font-semibold hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>

      <style>{`
        @keyframes form-fade {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-form-fade {
          animation: form-fade .5s ease-out forwards;
        }

        .input-glass {
          width: 100%;
          padding: 12px 16px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          font-size: 15px;
          outline: none;
          transition: all .25s;
        }

        .input-glass:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.25);
        }

        .btn-primary-indigo {
          width: 100%;
          background: linear-gradient(to right, #6366f1, #7c3aed);
          color: white;
          padding: 12px;
          border-radius: 12px;
          font-weight: 600;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(99,102,241,0.3);
          transition: .2s;
        }

        .btn-primary-indigo:hover {
          transform: scale(1.02);
          box-shadow: 0 6px 16px rgba(99,102,241,0.4);
        }

        .btn-primary-indigo:disabled {
          opacity: .7;
        }
      `}</style>
    </div>
  );
}
