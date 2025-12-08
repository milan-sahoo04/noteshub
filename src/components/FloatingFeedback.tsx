import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { HeaderFeedback } from "./HeaderFeedback";

export function FloatingFeedback() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* ⭐ Floating Bubble Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="
            fixed bottom-6 right-6 z-50
            w-14 h-14 rounded-full
            bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500
            shadow-xl shadow-purple-400/40
            flex items-center justify-center
            text-white
            animate-floatGlow
            hover:scale-110 active:scale-95
            transition-all duration-300
          "
        >
          <MessageCircle className="w-7 h-7" />
        </button>
      )}

      {/* ⭐ Popup Overlay */}
      {open && (
        <div
          className="
            fixed inset-0 bg-black/30 backdrop-blur-sm
            z-50 flex items-end sm:items-center justify-center
          "
        >
          <div
            className="
              bg-white/90 backdrop-blur-xl
              w-full sm:w-[420px]
              max-h-[85vh]
              rounded-t-3xl sm:rounded-3xl
              shadow-2xl border border-purple-100
              animate-popUp relative
            "
          >
            {/* Close Button */}
            <button
              onClick={() => setOpen(false)}
              className="
                absolute top-3 right-3 p-2 rounded-full
                hover:bg-gray-100 transition
              "
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>

            {/* Header Section */}
            <div
              className="
                px-5 py-3 text-white text-lg font-bold
                bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500
                rounded-t-3xl
                shadow-md
              "
            >
              Community Feedback ✦
            </div>

            {/* Feedback Content */}
            <div className="p-5 max-h-[65vh] overflow-y-auto">
              <HeaderFeedback />
            </div>
          </div>
        </div>
      )}

      {/* Animations */}
      <style>{`
        @keyframes floatGlow {
          0%, 100% { transform: translateY(0); box-shadow: 0 8px 25px rgba(138, 43, 226, 0.4); }
          50%      { transform: translateY(-6px); box-shadow: 0 12px 28px rgba(138, 43, 226, 0.55); }
        }
        .animate-floatGlow {
          animation: floatGlow 2.6s ease-in-out infinite;
        }

        @keyframes popUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-popUp {
          animation: popUp .28s ease-out;
        }
      `}</style>
    </>
  );
}
