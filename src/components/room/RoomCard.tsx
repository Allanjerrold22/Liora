"use client";

import { Users, FileText } from "lucide-react";
import Link from "next/link";
import type { Room } from "@/types/room";

interface RoomCardProps {
  room: Room & { documents?: { name: string; file_type: string } | null };
}

export default function RoomCard({ room }: RoomCardProps) {
  return (
    <Link href={`/room/${room.id}`}>
      <div className="glass-card p-5 hover:glass-card-hover transition-all duration-200 cursor-pointer">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Users size={18} className="text-accent" />
            </div>
            <div>
              <h3 className="font-medium text-sm">{room.name}</h3>
              {room.documents && (
                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                  <FileText size={12} />
                  {room.documents.name}
                </p>
              )}
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Code: <span className="font-mono">{room.invite_code}</span>
        </p>
      </div>
    </Link>
  );
}
