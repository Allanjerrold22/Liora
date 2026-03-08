"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import PageTransition from "@/components/layout/PageTransition";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Bell, Clock, Trash2, FileText } from "lucide-react";

interface Reminder {
  id: string;
  document_id: string;
  scheduled_for: string;
  is_cancelled: boolean;
  sent_at: string | null;
  documents?: { name: string };
}

export default function SettingsPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchReminders = useCallback(async () => {
    const { data } = await supabase
      .from("reminders")
      .select("*, documents(name)")
      .eq("is_cancelled", false)
      .is("sent_at", null)
      .order("scheduled_for", { ascending: true });
    if (data) setReminders(data);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  async function cancelReminder(id: string) {
    await supabase.from("reminders").update({ is_cancelled: true }).eq("id", id);
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold tracking-tight mb-8">Settings</h1>

        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={18} />
            <h2 className="font-medium">Reading Reminders</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Manage your scheduled email reminders. You can set new reminders from
            the viewer toolbar while reading.
          </p>

          {loading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="glass-card p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-2/3 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : reminders.length === 0 ? (
            <div className="glass-card p-6 text-center">
              <Clock size={32} className="mx-auto text-muted-foreground mb-2" strokeWidth={1.5} />
              <p className="text-sm text-muted-foreground">No upcoming reminders</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reminders.map((r) => (
                <div key={r.id} className="glass-card p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText size={16} className="text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{r.documents?.name ?? "Document"}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(r.scheduled_for).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => cancelReminder(r.id)}
                  >
                    <Trash2 size={14} className="text-red-400" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="font-medium mb-4">About</h2>
          <div className="glass-card p-4">
            <p className="text-sm text-muted-foreground">
              Liora Studio v0.1.0 — Read, annotate, and collaborate on documents together.
            </p>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
