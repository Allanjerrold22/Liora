"use client";

import { useEffect, useCallback, useState } from "react";
import type { Annotation } from "@/types/annotation";

export function useAnnotations(documentId: string | null) {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAnnotations = useCallback(async () => {
    if (!documentId) return;
    setLoading(true);
    const res = await fetch(`/api/annotations?documentId=${documentId}`);
    if (res.ok) setAnnotations(await res.json());
    setLoading(false);
  }, [documentId]);

  useEffect(() => {
    fetchAnnotations();
  }, [fetchAnnotations]);

  const addAnnotation = useCallback(
    async (annotation: Omit<Annotation, "id" | "user_id" | "created_at" | "updated_at">) => {
      const res = await fetch("/api/annotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(annotation),
      });
      if (res.ok) {
        const data = await res.json();
        setAnnotations((prev) => [...prev, data]);
        return data;
      }
      return null;
    },
    []
  );

  const updateAnnotation = useCallback(async (id: string, updates: Partial<Annotation>) => {
    const res = await fetch(`/api/annotations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const data = await res.json();
      setAnnotations((prev) => prev.map((a) => (a.id === id ? data : a)));
      return data;
    }
    return null;
  }, []);

  const deleteAnnotation = useCallback(async (id: string) => {
    await fetch(`/api/annotations/${id}`, { method: "DELETE" });
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return { annotations, loading, fetchAnnotations, addAnnotation, updateAnnotation, deleteAnnotation };
}
