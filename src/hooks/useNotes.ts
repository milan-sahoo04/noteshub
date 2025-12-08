import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Note } from "../types";

/* ================================================================
   ⭐ Hook: Load PUBLIC Notes + Filters + Sorting + Avg Rating
================================================================== */
export function useNotes(filters?: {
  subject?: string;
  course?: string;
  search?: string;
  sort?: string;
}) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [refreshFlag, setRefreshFlag] = useState(0);
  const refresh = () => setRefreshFlag((v) => v + 1);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true);
        setError(null);

        let query = supabase
          .from("notes")
          .select(
            `
            *,
            ratings:note_ratings(rating)
          `
          )
          .eq("is_public", true);

        /* ---------------- FILTERS ---------------- */
        if (filters?.subject) query = query.eq("subject", filters.subject);
        if (filters?.course) query = query.eq("course", filters.course);

        if (filters?.search) {
          const s = filters.search;
          query = query.or(`title.ilike.%${s}%,description.ilike.%${s}%`);
        }

        /* -------- Default Sort (except rating sort) -------- */
        if (filters?.sort && filters.sort !== "rating_desc") {
          const sortKey = filters.sort;

          const sortMap: Record<string, { field: string; asc: boolean }> = {
            views_desc: { field: "views", asc: false },
            downloads_desc: { field: "downloads", asc: false },
            date_desc: { field: "created_at", asc: false },
            date_asc: { field: "created_at", asc: true },
          };

          if (sortMap[sortKey]) {
            query = query.order(sortMap[sortKey].field, {
              ascending: sortMap[sortKey].asc,
            });
          }
        } else {
          // default sort newest first
          query = query.order("created_at", { ascending: false });
        }

        const { data, error } = await query;
        if (error) throw error;

        /* ---------------- PROCESSING AVG RATING ---------------- */
        const processed: Note[] = (data || []).map((n: any) => {
          const r = n.ratings || [];
          const avg =
            r.length > 0
              ? r.reduce(
                  (s: number, x: { rating: number }) => s + x.rating,
                  0
                ) / r.length
              : null;

          return {
            ...n,
            average_rating: avg,
          } as Note;
        });

        /* ---------------- SORT BY RATING ---------------- */
        if (filters?.sort === "rating_desc") {
          processed.sort(
            (a, b) => (b.average_rating || 0) - (a.average_rating || 0)
          );
        }

        setNotes(processed);
      } catch (err: any) {
        setError(err.message || "Failed to load notes");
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

/* ================================================================
   ⭐ Hook: Load Notes Uploaded by Specific User (with rating)
================================================================== */
export function useUserNotes(userId?: string) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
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

        const processed: Note[] = (data || []).map((n: any) => {
          const r = n.ratings || [];
          const avg =
            r.length > 0
              ? r.reduce(
                  (s: number, x: { rating: number }) => s + x.rating,
                  0
                ) / r.length
              : null;

          return {
            ...n,
            average_rating: avg,
          } as Note;
        });

        setNotes(processed);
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
