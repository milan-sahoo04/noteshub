import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/Header";
import { useAuth } from "../context/AuthContext";
import { Upload as UploadIcon, FileText, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";

const SUBJECTS = ["TES", "OS", "FSWD", "JAVA", "CNUP", "DBMS"];
const COURSES = ["Semester 1", "Semester 2", "Semester 3", "Semester 4"];

const MAX_FILE_SIZE_MB = 50;

export function Upload() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [course, setCourse] = useState("");
  const [tags, setTags] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!user) {
    navigate("/login");
    return null;
  }

  const acceptedFileTypes =
    ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.txt,.rtf,.csv";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      if (selectedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setError(`File size must be less than ${MAX_FILE_SIZE_MB}MB`);
        setFile(null);
      } else {
        setFile(selectedFile);
        setError("");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    if (!subject) {
      setError("Please select a subject.");
      return;
    }

    setLoading(true);

    try {
      const ext = file.name.split(".").pop();
      const uniqueFile = `${Date.now()}_${Math.random()
        .toString(36)
        .slice(2)}.${ext}`;

      const storagePath = `${user.id}/${uniqueFile}`;

      const { error: uploadError } = await supabase.storage
        .from("notes")
        .upload(storagePath, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("notes").getPublicUrl(storagePath);

      const tagArray = tags
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      const { error: insertError } = await supabase.from("notes").insert([
        {
          title,
          description,
          subject,
          course: course || null,
          tags: tagArray,
          file_url: publicUrl,
          file_name: file.name,
          storage_path: storagePath,
          file_size: file.size,
          file_type: file.type,
          uploaded_by: user.id,
          uploader_name: user.user_metadata?.full_name || "Anonymous",
          is_public: isPublic,
          views: 0,
          downloads: 0,
        },
      ]);

      if (insertError) throw insertError;

      navigate("/");
    } catch (err) {
      console.error("Upload Error:", err);
      setError(
        err instanceof Error ? err.message : "Upload failed unexpectedly."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef2ff] via-white to-[#f5f3ff] relative overflow-hidden">
      <Header />

      {/* Soft ambient background lights */}
      <div className="absolute w-96 h-96 bg-indigo-300/20 rounded-full blur-[120px] top-24 left-10 animate-pulse-slow"></div>
      <div className="absolute w-[500px] h-[500px] bg-purple-300/20 rounded-full blur-[160px] bottom-10 right-10 animate-pulse-slow"></div>

      <main className="max-w-2xl mx-auto px-5 py-16 relative z-10">
        <div className="bg-white/80 backdrop-blur-xl shadow-2xl border border-white/40 rounded-3xl p-10 animate-fade-in">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-10 text-center tracking-tight drop-shadow-sm">
            Upload Notes
          </h1>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-300 rounded-lg text-red-700 font-semibold shadow-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Title */}
            <div>
              <label className="label">Title *</label>
              <input
                type="text"
                required
                className="input-box"
                placeholder="E.g., Operating Systems Unit-2 Notes"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div>
              <label className="label">Description</label>
              <textarea
                className="input-box h-28"
                placeholder="Brief description of the notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Subject + Course */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="label">Subject *</label>
                <select
                  className="input-box"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  <option value="">Select subject</option>
                  {SUBJECTS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Course / Semester</label>
                <select
                  className="input-box"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                >
                  <option value="">Optional</option>
                  {COURSES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="label">Tags (comma separated)</label>
              <input
                className="input-box"
                placeholder="os, cpu scheduling, algorithms"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="label">File (Max {MAX_FILE_SIZE_MB}MB) *</label>

              <div
                className={`group border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer
                ${
                  file
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-gray-300 hover:border-indigo-500 hover:bg-indigo-50/30"
                }`}
              >
                <input
                  id="file-input"
                  type="file"
                  accept={acceptedFileTypes}
                  className="hidden"
                  onChange={handleFileChange}
                />

                <label htmlFor="file-input" className="cursor-pointer block">
                  {file ? (
                    <div className="space-y-2">
                      <FileText className="w-12 h-12 text-indigo-600 mx-auto transition-transform group-hover:scale-110" />

                      <p className="font-semibold">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(1)} MB — Click to
                        change
                      </p>
                    </div>
                  ) : (
                    <div>
                      <UploadIcon className="w-14 h-14 text-gray-400 mx-auto mb-3 transition-transform group-hover:scale-110" />

                      <p className="font-medium text-gray-700">
                        Click or drag to upload file
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Supports PDF, DOCX, PPT, Images & more.
                      </p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Public toggle */}
            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="w-5 h-5 accent-indigo-600"
              />
              <label className="text-gray-700 font-medium">
                Make this note publicly visible
              </label>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || !file || !subject}
              className="btn-primary flex justify-center items-center gap-2"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              {loading ? "Uploading..." : "Upload Note"}
            </button>
          </form>
        </div>
      </main>

      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: .7; transform: scale(1); }
          50% { opacity: .9; transform: scale(1.05); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 8s ease-in-out infinite;
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(25px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in .6s ease-out forwards;
        }

        .label {
          font-weight: 600;
          font-size: .95rem;
          color: #374151;
          margin-bottom: 6px;
          display: block;
        }

        .input-box {
          width: 100%;
          padding: 14px 16px;
          border: 1px solid #d1d5db;
          border-radius: 14px;
          background: white;
          transition: .2s;
        }
        .input-box:focus {
          outline: none;
          border-color: #6366f1;
          box-shadow: 0 0 0 3px #6366f133;
        }

        .btn-primary {
          width: 100%;
          padding: 16px;
          background: linear-gradient(to right, #4f46e5, #6366f1);
          color: white;
          border-radius: 14px;
          font-size: 1rem;
          font-weight: 700;
          box-shadow: 0 4px 14px #6366f133;
          transition: .2s;
        }
        .btn-primary:hover {
          transform: scale(1.03);
          background: linear-gradient(to right, #4338ca, #4f46e5);
        }
        .btn-primary:disabled {
          opacity: .6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
