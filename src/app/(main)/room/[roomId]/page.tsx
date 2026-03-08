"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PageTransition from "@/components/layout/PageTransition";
import { Copy, Check, Users, BookOpen } from "lucide-react";
import Button from "@/components/ui/Button";
import Link from "next/link";
import type { RoomMember } from "@/types/room";

interface RoomData {
  id: string;
  name: string;
  invite_code: string;
  documents: { id: string; name: string; file_type: string } | null;
  room_members: RoomMember[];
  signed_url: string | null;
}

export default function RoomDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const roomId = params.roomId as string;
  const inviteCode = searchParams.get("code");
  const [room, setRoom] = useState<RoomData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [joining, setJoining] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Record<string, { current_page: number }>>({});
  const supabase = createClient();

  const joinRoom = useCallback(async () => {
    if (!inviteCode) return;
    setJoining(true);
    await fetch(`/api/rooms/${roomId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invite_code: inviteCode }),
    });
    setJoining(false);
  }, [inviteCode, roomId]);

  const fetchRoom = useCallback(async () => {
    const res = await fetch(`/api/rooms/${roomId}`);
    if (res.ok) {
      setRoom(await res.json());
    }
    setLoading(false);
  }, [roomId]);

  useEffect(() => {
    async function init() {
      if (inviteCode) await joinRoom();
      fetchRoom();
    }
    init();
  }, [inviteCode, joinRoom, fetchRoom]);

  useEffect(() => {
    if (!room) return;

    const channel = supabase.channel(`room:${roomId}`);

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const users: Record<string, { current_page: number }> = {};
        Object.entries(state).forEach(([key, presences]) => {
          const p = presences[0] as { current_page?: number } | undefined;
          if (p) users[key] = { current_page: p.current_page ?? 1 };
        });
        setOnlineUsers(users);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ current_page: 1 });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [room, roomId, supabase]);

  async function copyInviteLink() {
    if (!room) return;
    const link = `${window.location.origin}/room/${room.id}?code=${room.invite_code}`;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading || joining) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="h-8 bg-muted rounded w-1/2 animate-pulse mb-4" />
        <div className="glass-card p-6 animate-pulse h-48" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">Room not found</p>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{room.name}</h1>
            {room.documents && (
              <p className="text-sm text-muted-foreground mt-1">
                Reading: {room.documents.name}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {room.documents && (
              <Link href={`/viewer/${room.documents.id}`}>
                <Button size="sm">
                  <BookOpen size={14} />
                  Open Reader
                </Button>
              </Link>
            )}
            <Button size="sm" variant="secondary" onClick={copyInviteLink}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy Invite Link"}
            </Button>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="font-medium mb-4 flex items-center gap-2">
            <Users size={18} />
            Members ({room.room_members.length})
          </h2>
          <div className="flex flex-col gap-3">
            {room.room_members.map((member) => {
              const online = Object.keys(onlineUsers).includes(member.user_id);
              return (
                <div key={member.id} className="flex items-center justify-between py-2 border-b border-border-light last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${online ? "bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.5)]" : "bg-gray-300"}`} />
                    <div>
                      <p className="text-sm font-medium">
                        {member.profile?.display_name || member.profile?.email || "Member"}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">{member.role}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    Page {onlineUsers[member.user_id]?.current_page ?? member.current_page}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
