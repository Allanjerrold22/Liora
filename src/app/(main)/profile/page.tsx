"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import PageTransition from "@/components/layout/PageTransition";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { LogOut, Save, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email ?? "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .single();

      if (profile) setDisplayName(profile.display_name ?? "");
      setLoading(false);
    }
    loadProfile();
  }, [supabase]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", user.id);

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto">
        <div className="h-8 bg-muted rounded w-1/3 animate-pulse mb-6" />
        <div className="glass-card p-6 animate-pulse h-40" />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-semibold tracking-tight mb-8">Profile</h1>

        <form onSubmit={handleSave} className="glass-card p-6 flex flex-col gap-4">
          <Input
            id="email"
            label="Email"
            value={email}
            disabled
            className="opacity-60"
          />
          <Input
            id="display-name"
            label="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
          />
          <Button type="submit" disabled={saving} className="mt-2">
            {saving ? (
              <><Loader2 size={16} className="animate-spin" /> Saving...</>
            ) : saved ? (
              "Saved!"
            ) : (
              <><Save size={16} /> Save Changes</>
            )}
          </Button>
        </form>

        <div className="mt-8">
          <Button variant="ghost" onClick={handleSignOut} className="text-red-500 hover:bg-red-50 w-full">
            <LogOut size={16} />
            Sign out
          </Button>
        </div>
      </div>
    </PageTransition>
  );
}
