import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Header } from "../components/Header";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

import {
  Loader2,
  Upload,
  FileText,
  Tag,
  BookMarked,
  Layers,
} from "lucide-react";

const SUBJECTS = ["TES", "OS", "FSWD", "JAVA", "CNUP", "DBMS"];
const COURSES = ["Semester 1", "Semester 2", "Semester 3", "Semester 4"];

type NoteType = {
  id: string;
  title: string;
  description: string;
  subject: string;
  course: string | null;
  tags: string[];
  storage_path: string | null;
  file_url: string;
  file_name: string;
};

export function EditNote() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [note, setNote] = useState<NoteType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Editable fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [course, setCourse] = useState("");
  const [tags, setTags] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) navigate("/login");
  }, [user]);

  // Load note
  useEffect(() => {
    if (!id) return;
    loadNote();
  }, [id]);

  async function loadNote() {
    setLoading(true);

    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      setError("Note not found.");
      setLoading(false);
      return;
    }

    setNote(data);
    setTitle(data.title);
    setDescription(data.description || "");
    setSubject(data.subject);
    setCourse(data.course || "");
    setTags((data.tags || []).join(", "));
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    if (!note) return;
    if (!user) return;

    try {
      let storage_path = note.storage_path;
      let file_url = note.file_url;

      // Upload new file if selected
      if (file) {
        if (storage_path) {
          await supabase.storage.from("notes").remove([storage_path]);
        }

        const ext = file.name.split(".").pop();
        const newName = `${Date.now()}_${Math.random()
          .toString(36)
          .slice(2)}.${ext}`;

        storage_path = `${user.id}/${newName}`;

        const upload = await supabase.storage
          .from("notes")
          .upload(storage_path, file);

        if (upload.error) throw upload.error;

        const { data: urlData } = supabase.storage
          .from("notes")
          .getPublicUrl(storage_path);

        file_url = urlData.publicUrl;
      }

      const tagArray = tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const { error: updateError } = await supabase
        .from("notes")
        .update({
          title,
          description,
          subject,
          course: course || null,
          tags: tagArray,
          file_url,
          storage_path,
        })
        .eq("id", id);

      if (updateError) throw updateError;

      navigate(`/note/${id}?updated=true`);
    } catch (err) {
      console.error(err);
      setError("Failed to update note.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white/80 backdrop-blur-xl border border-indigo-100 shadow-2xl rounded-3xl p-8 animate-fadeIn">
          <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-indigo-600 to-purple-600 text-transparent bg-clip-text">
            Edit Note
          </h1>

          {error && (
            <p className="mb-4 p-3 bg-red-100 text-red-600 rounded-lg">
              {error}
            </p>
          )}

          <form className="space-y-6" onSubmit={handleSave}>
            {/* Title */}
            <div>
              <label className="text-gray-700 font-semibold flex items-center gap-2 mb-1">
                <FileText className="w-5 h-5 text-indigo-600" /> Title
              </label>
              <input
                className="w-full border p-3 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500"
                value={title}
                required
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter note title..."
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-gray-700 font-semibold mb-1 flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" /> Description
              </label>
              <textarea
                className="w-full border p-3 rounded-xl shadow-sm h-28 focus:ring-2 focus:ring-purple-500"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write a short description..."
              />
            </div>

            {/* Subject */}
            <div>
              <label className="text-gray-700 font-semibold mb-1 flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-indigo-600" /> Subject
              </label>
              <select
                className="w-full border p-3 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-600"
                value={subject}
                required
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="">Select Subject</option>
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Course */}
            <div>
              <label className="text-gray-700 font-semibold mb-1 flex items-center gap-2">
                <Layers className="w-5 h-5 text-purple-600" /> Course
              </label>
              <select
                className="w-full border p-3 rounded-xl shadow-sm focus:ring-2 focus:ring-purple-600"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
              >
                <option value="">Select Course (optional)</option>
                {COURSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div>
              <label className="text-gray-700 font-semibold mb-1 flex items-center gap-2">
                <Tag className="w-5 h-5 text-indigo-600" /> Tags
              </label>
              <input
                className="w-full border p-3 rounded-xl shadow-sm"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="comma separated tags"
              />
            </div>

            {/* File Upload */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1">
                Replace File (optional)
              </p>

              <label className="flex flex-col items-center justify-center w-full p-5 border border-dashed border-indigo-300 rounded-2xl bg-indigo-50/40 cursor-pointer hover:bg-indigo-100/50 transition">
                <Upload className="w-8 h-8 text-indigo-600 mb-2" />
                <p className="text-sm text-gray-600">
                  {file ? file.name : "Click to upload a new file"}
                </p>

                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>

              <p className="text-xs text-gray-500 mt-1">{note?.file_name}</p>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:opacity-90 transition flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-5 h-5 animate-spin" />}
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </form>
        </div>
      </main>

      {/* Page Animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out; }
      `}</style>
    </div>
  );
}
