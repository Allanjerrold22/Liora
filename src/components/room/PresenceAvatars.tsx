"use client";

import { cn } from "@/lib/utils/cn";

interface PresenceAvatarsProps {
  users: { userId: string; displayName?: string; currentPage: number }[];
  maxVisible?: number;
}

export default function PresenceAvatars({ users, maxVisible = 4 }: PresenceAvatarsProps) {
  const visible = users.slice(0, maxVisible);
  const remaining = users.length - maxVisible;

  if (users.length === 0) return null;

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((user) => {
        const initials = (user.displayName ?? user.userId)
          .charAt(0)
          .toUpperCase();
        return (
          <div
            key={user.userId}
            title={`${user.displayName ?? "User"} — Page ${user.currentPage}`}
            className={cn(
              "w-7 h-7 rounded-full bg-accent text-white text-xs font-medium",
              "flex items-center justify-center border-2 border-white"
            )}
          >
            {initials}
          </div>
        );
      })}
      {remaining > 0 && (
        <div className="w-7 h-7 rounded-full bg-muted text-muted-foreground text-xs font-medium flex items-center justify-center border-2 border-white">
          +{remaining}
        </div>
      )}
    </div>
  );
}
