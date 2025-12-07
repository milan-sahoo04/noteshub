import { useEffect, useState } from "react";
import type { Note } from "../types";
import { supabase } from "../lib/supabase";

/* ------------------------------------------------------------------
   Load PUBLIC notes + filters + refresh support
--------------------------------------------------------------------- */
export function useNotes(filters?: {
  subject?: string;
  course?: string;
  search?: string;
  sort?: string;
}) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Trigger refresh on Home when delete/update happens
  const [refreshFlag, setRefreshFlag] = useState(0);

  // Called from Home OR NoteDetail (after delete)
  const refresh = () => setRefreshFlag((v) => v + 1);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true);
        setError(null);

        let query = supabase.from("notes").select("*").eq("is_public", true);

        if (filters?.subject) query = query.eq("subject", filters.subject);
        if (filters?.course) query = query.eq("course", filters.course);

        if (filters?.search) {
          const s = filters.search;
          query = query.or(`title.ilike.%${s}%,description.ilike.%${s}%`);
        }

        if (filters?.sort) {
          switch (filters.sort) {
            case "views_desc":
              query = query.order("views", { ascending: false });
              break;
            case "downloads_desc":
              query = query.order("downloads", { ascending: false });
              break;
            case "rating_desc":
              query = query.order("average_rating", { ascending: false });
              break;
            case "date_desc":
              query = query.order("created_at", { ascending: false });
              break;
            case "date_asc":
              query = query.order("created_at", { ascending: true });
              break;
          }
        } else {
          query = query.order("created_at", { ascending: false });
        }

        const { data, error } = await query;
        if (error) throw error;

        setNotes((data || []) as Note[]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load notes");
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, [
    filters?.search,
    filters?.subject,
    filters?.course,
    filters?.sort,
    refreshFlag,
  ]);

  return { notes, loading, error, refresh };
}

/* ------------------------------------------------------------------
   Load notes uploaded by a specific user
--------------------------------------------------------------------- */
export function useUserNotes(userId?: string) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    const fetchNotes = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error } = await supabase
          .from("notes")
          .select("*")
          .eq("uploaded_by", userId)
          .order("created_at", { ascending: false });

        if (error) throw error;

        setNotes((data || []) as Note[]);
      } catch {
        setError("Failed to load notes");
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, [userId]);

  return { notes, loading, error };
}
