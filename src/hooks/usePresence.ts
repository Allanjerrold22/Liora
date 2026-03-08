"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

interface PresenceUser {
  userId: string;
  currentPage: number;
  displayName?: string;
}

export function usePresence(roomId: string | null) {
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([]);
  const supabase = createClient();

  const updatePage = useCallback(
    async (page: number) => {
      if (!roomId) return;
      const channel = supabase.channel(`room:${roomId}`);
      await channel.track({ current_page: page });
    },
    [roomId, supabase]
  );

  useEffect(() => {
    if (!roomId) return;

    const channel = supabase.channel(`room:${roomId}`);

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const users: PresenceUser[] = [];
        Object.entries(state).forEach(([key, presences]) => {
          const p = presences[0] as { current_page?: number; display_name?: string } | undefined;
          if (p) {
            users.push({
              userId: key,
              currentPage: p.current_page ?? 1,
              displayName: p.display_name,
            });
          }
        });
        setOnlineUsers(users);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, supabase]);

  return { onlineUsers, updatePage };
}
