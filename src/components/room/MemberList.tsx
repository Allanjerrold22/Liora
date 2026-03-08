"use client";

import type { RoomMember } from "@/types/room";
import Badge from "@/components/ui/Badge";

interface MemberListProps {
  members: RoomMember[];
  onlineUserIds: string[];
}

export default function MemberList({ members, onlineUserIds }: MemberListProps) {
  return (
    <div className="flex flex-col gap-3">
      {members.map((member) => {
        const online = onlineUserIds.includes(member.user_id);
        return (
          <div
            key={member.id}
            className="flex items-center justify-between py-2 border-b border-border-light last:border-0"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  online
                    ? "bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.5)]"
                    : "bg-gray-300"
                }`}
              />
              <div>
                <p className="text-sm font-medium">
                  {member.profile?.display_name || member.profile?.email || "Member"}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant={member.role === "owner" ? "warning" : "default"}>
                    {member.role}
                  </Badge>
                  {online && <Badge variant="success">online</Badge>}
                </div>
              </div>
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              Page {member.current_page}
            </span>
          </div>
        );
      })}
    </div>
  );
}
