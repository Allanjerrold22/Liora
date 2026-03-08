"use client";

import { useEffect, useCallback, useState } from "react";
import type { Room } from "@/types/room";

export function useRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRooms = useCallback(async () => {
    const res = await fetch("/api/rooms");
    if (res.ok) setRooms(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const createRoom = useCallback(async (name: string, documentId: string) => {
    const res = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, document_id: documentId }),
    });
    if (res.ok) {
      const room = await res.json();
      setRooms((prev) => [room, ...prev]);
      return room;
    }
    return null;
  }, []);

  const deleteRoom = useCallback(async (id: string) => {
    await fetch(`/api/rooms/${id}`, { method: "DELETE" });
    setRooms((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { rooms, loading, fetchRooms, createRoom, deleteRoom };
}
