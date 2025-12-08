import { useEffect, useState } from "react";
import type { Note } from "../types";
import { supabase } from "../lib/supabase";

/* ------------------------------------------------------------------
   Load PUBLIC notes + average rating + filters + sorting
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

  const [refreshFlag, setRefreshFlag] = useState(0);
  const refresh = () => setRefreshFlag((v) => v + 1);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true);
        setError(null);

        /* ⭐ Load notes + ratings array */
        let query = supabase
          .from("notes")
          .select(
            `
            *,
            ratings:note_ratings(rating)
          `
          )
          .eq("is_public", true);

        /* Filters */
        if (filters?.subject) query = query.eq("subject", filters.subject);
        if (filters?.course) query = query.eq("course", filters.course);

        if (filters?.search) {
          const s = filters.search;
          query = query.or(`title.ilike.%${s}%,description.ilike.%${s}%`);
        }

        /* Sorting (non-rating fields) */
        if (filters?.sort && filters.sort !== "rating_desc") {
          switch (filters.sort) {
            case "views_desc":
              query = query.order("views", { ascending: false });
              break;
            case "downloads_desc":
              query = query.order("downloads", { ascending: false });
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

        /* ⭐ Convert ratings[] → average_rating */
        const processed = (data || []).map((note: any) => {
          const arr = note.ratings || [];
          const avg =
            arr.length === 0
              ? null
              : arr.reduce((s: number, r: any) => s + r.rating, 0) / arr.length;

          return {
            ...note,
            average_rating: avg,
          };
        });

        /* ⭐ Sorting by rating */
        if (filters?.sort === "rating_desc") {
          processed.sort(
            (a, b) => (b.average_rating || 0) - (a.average_rating || 0)
          );
        }

        setNotes(processed as Note[]);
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
   Load notes uploaded by a specific user (with rating too)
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

        const { data, error } = await supabase
          .from("notes")
          .select(
            `
            *,
            ratings:note_ratings(rating)
          `
          )
          .eq("uploaded_by", userId)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const processed = (data || []).map((note: any) => {
          const arr = note.ratings || [];
          const avg =
            arr.length === 0
              ? null
              : arr.reduce((s: number, r: any) => s + r.rating, 0) / arr.length;

          return {
            ...note,
            average_rating: avg,
          };
        });

        setNotes(processed as Note[]);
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
