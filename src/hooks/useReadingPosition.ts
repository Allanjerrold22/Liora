"use client";

import { useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useViewerStore } from "@/stores/useViewerStore";

export function useReadingPosition(documentId: string | null) {
  const supabase = createClient();
  const { currentPage, setCurrentPage } = useViewerStore();
  const savedPage = useRef(0);
  const debounceTimer = useRef<NodeJS.Timeout>(undefined);

  // Load last bookmark on mount
  useEffect(() => {
    if (!documentId) return;
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("bookmarks")
        .select("page_number")
        .eq("document_id", documentId)
        .eq("user_id", user.id)
        .single();

      if (data?.page_number && data.page_number > 1) {
        savedPage.current = data.page_number;
        setCurrentPage(data.page_number);

        // Scroll to saved page after a short delay for rendering
        setTimeout(() => {
          const scrollTo = (window as unknown as Record<string, (page: number) => void>)
            .__lioraScrollToPage;
          if (scrollTo) scrollTo(data.page_number);
        }, 500);
      }
    }
    load();
  }, [documentId, supabase, setCurrentPage]);

  // Debounced save on page change
  const savePosition = useCallback(
    (page: number) => {
      if (!documentId || page === savedPage.current) return;
      if (debounceTimer.current) clearTimeout(debounceTimer.current);

      debounceTimer.current = setTimeout(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        await supabase
          .from("bookmarks")
          .upsert(
            {
              user_id: user.id,
              document_id: documentId,
              page_number: page,
            },
            { onConflict: "user_id,document_id" }
          );

        savedPage.current = page;
      }, 1500);
    },
    [documentId, supabase]
  );

  useEffect(() => {
    if (currentPage > 0) savePosition(currentPage);
  }, [currentPage, savePosition]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);
}
