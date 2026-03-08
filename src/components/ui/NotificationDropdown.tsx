"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Bell, Users, Clock, BookOpen, Check, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDistanceToNow, isPast, isWithinInterval, addHours } from "date-fns";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { motion, AnimatePresence } from "motion/react";

interface NotifItem {
  id: string;
  type: "reminder" | "room";
  title: string;
  subtitle: string;
  time: string;
  read: boolean;
  action?: () => void;
  actionLabel?: string;
}

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotifItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const panelRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();
  const router = useRouter();

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const [remindersRes, roomsRes] = await Promise.all([
      supabase
        .from("reminders")
        .select("id, scheduled_for, is_cancelled, sent_at, documents(id, name)")
        .eq("user_id", user.id)
        .eq("is_cancelled", false)
        .order("scheduled_for", { ascending: true })
        .limit(10),
      supabase
        .from("room_members")
        .select("id, joined_at, room_id, rooms(id, name, invite_code, documents(name))")
        .eq("user_id", user.id)
        .order("joined_at", { ascending: false })
        .limit(5),
    ]);

    const notifs: NotifItem[] = [];
    const stored = JSON.parse(localStorage.getItem("liora_read_notifs") ?? "[]") as string[];
    const readSet = new Set(stored);
    setReadIds(readSet);

    // Reminders
    for (const r of remindersRes.data ?? []) {
      const doc = r.documents as unknown as { id: string; name: string } | null;
      const due = new Date(r.scheduled_for);
      const upcoming = !isPast(due) && isWithinInterval(due, { start: new Date(), end: addHours(new Date(), 24) });
      const overdue = isPast(due) && !r.sent_at;

      if (!upcoming && !overdue) continue;

      const id = `reminder-${r.id}`;
      notifs.push({
        id,
        type: "reminder",
        title: overdue
          ? `Missed reminder: ${doc?.name ?? "Document"}`
          : `Reminder in ${formatDistanceToNow(due)}`,
        subtitle: `Continue reading "${doc?.name ?? "document"}"`,
        time: formatDistanceToNow(due, { addSuffix: true }),
        read: readSet.has(id),
        action: doc ? () => router.push(`/viewer/${doc.id}`) : undefined,
        actionLabel: "Open",
      });
    }

    // Rooms
    for (const m of roomsRes.data ?? []) {
      const room = m.rooms as unknown as { id: string; name: string; documents?: { name: string } | null } | null;
      if (!room) continue;
      const id = `room-${m.room_id}`;
      notifs.push({
        id,
        type: "room",
        title: `Room: ${room.name}`,
        subtitle: room.documents?.name ? `Reading "${room.documents.name}"` : "Active room",
        time: formatDistanceToNow(new Date(m.joined_at), { addSuffix: true }),
        read: readSet.has(id),
        action: () => router.push(`/room/${room.id}`),
        actionLabel: "Open Room",
      });
    }

    setItems(notifs);
    setLoading(false);
  }, [supabase, router]);

  // Load on open
  useEffect(() => {
    if (open) loadNotifications();
  }, [open, loadNotifications]);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function markRead(id: string) {
    setReadIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem("liora_read_notifs", JSON.stringify([...next]));
      return next;
    });
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));
  }

  function markAllRead() {
    const all = new Set(items.map((i) => i.id));
    setReadIds(all);
    localStorage.setItem("liora_read_notifs", JSON.stringify([...all]));
    setItems((prev) => prev.map((i) => ({ ...i, read: true })));
  }

  const unread = items.filter((i) => !i.read && !readIds.has(i.id)).length;

  return (
    <div ref={panelRef} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "relative p-2 rounded-xl transition-all cursor-pointer",
          open ? "bg-gray-100 text-gray-900" : "text-muted-foreground hover:bg-gray-100 hover:text-gray-700"
        )}
        aria-label="Notifications"
      >
        <Bell size={18} strokeWidth={1.8} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-full mt-2 w-[360px] bg-white rounded-2xl shadow-xl border border-border-light z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border-light">
              <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
              {unread > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-gray-700 cursor-pointer transition-colors"
                >
                  <Check size={12} />
                  Mark all read
                </button>
              )}
            </div>

            {/* Body */}
            <div className="max-h-[400px] overflow-y-auto divide-y divide-border-light">
              {loading ? (
                <div className="flex flex-col gap-3 p-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse flex gap-3">
                      <div className="w-8 h-8 rounded-xl bg-muted shrink-0" />
                      <div className="flex-1">
                        <div className="h-3 bg-muted rounded w-3/4 mb-1.5" />
                        <div className="h-2.5 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                  <div className="w-10 h-10 rounded-2xl bg-muted flex items-center justify-center mb-3">
                    <Bell size={18} className="text-muted-foreground" strokeWidth={1.5} />
                  </div>
                  <p className="text-sm font-medium text-gray-700">All caught up</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Reminders and room invites will appear here.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-start gap-3 px-4 py-3 transition-colors",
                      !item.read ? "bg-blue-50/40" : "hover:bg-muted/50"
                    )}
                  >
                    {/* Icon */}
                    <div
                      className={cn(
                        "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                        item.type === "reminder" ? "bg-amber-100" : "bg-indigo-100"
                      )}
                    >
                      {item.type === "reminder" ? (
                        <Clock size={14} className="text-amber-600" />
                      ) : (
                        <Users size={14} className="text-indigo-600" />
                      )}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm leading-snug", !item.read ? "font-semibold text-gray-900" : "font-medium text-gray-700")}>
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{item.subtitle}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{item.time}</p>
                    </div>

                    {/* Action */}
                    {item.action && (
                      <button
                        onClick={() => {
                          markRead(item.id);
                          item.action?.();
                          setOpen(false);
                        }}
                        className="flex items-center gap-0.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer shrink-0 mt-0.5 transition-colors"
                      >
                        {item.actionLabel}
                        <ChevronRight size={12} />
                      </button>
                    )}

                    {/* Unread dot */}
                    {!item.read && (
                      <button
                        onClick={() => markRead(item.id)}
                        className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5 cursor-pointer hover:bg-blue-400 transition-colors"
                        aria-label="Mark as read"
                      />
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
