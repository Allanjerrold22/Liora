"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import PageTransition from "@/components/layout/PageTransition";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { Plus, Users, FileText } from "lucide-react";
import type { Room } from "@/types/room";
import type { Document } from "@/types/document";
import Link from "next/link";

export default function RoomPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [selectedDoc, setSelectedDoc] = useState("");
  const [creating, setCreating] = useState(false);
  const supabase = createClient();

  const fetchRooms = useCallback(async () => {
    const res = await fetch("/api/rooms");
    if (res.ok) setRooms(await res.json());
    setLoading(false);
  }, []);

  const fetchDocuments = useCallback(async () => {
    const { data } = await supabase
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setDocuments(data);
  }, [supabase]);

  useEffect(() => {
    fetchRooms();
    fetchDocuments();
  }, [fetchRooms, fetchDocuments]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!roomName.trim() || !selectedDoc) return;
    setCreating(true);

    const res = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: roomName, document_id: selectedDoc }),
    });

    if (res.ok) {
      setShowCreate(false);
      setRoomName("");
      setSelectedDoc("");
      fetchRooms();
    }
    setCreating(false);
  }

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">My Rooms</h1>
          <Button onClick={() => setShowCreate(true)} size="sm">
            <Plus size={16} />
            Create Room
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass-card p-5 animate-pulse">
                <div className="h-5 bg-muted rounded w-2/3 mb-2" />
                <div className="h-4 bg-muted rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center py-16">
            <Users size={40} className="mx-auto text-muted-foreground mb-3" strokeWidth={1.5} />
            <p className="text-sm text-muted-foreground">
              No rooms yet. Create one to read together with friends.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rooms.map((room) => (
              <Link key={room.id} href={`/room/${room.id}`}>
                <div className="glass-card p-5 hover:glass-card-hover transition-all duration-200 cursor-pointer">
                  <h3 className="font-medium">{room.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Code: {room.invite_code}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Room">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input
            id="room-name"
            label="Room name"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="Reading group"
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Document</label>
            {documents.length === 0 ? (
              <p className="text-xs text-muted-foreground">Upload a document first</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-48 overflow-auto">
                {documents.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDoc(doc.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                      selectedDoc === doc.id
                        ? "bg-primary text-white"
                        : "bg-muted hover:bg-gray-200"
                    }`}
                  >
                    <FileText size={16} />
                    {doc.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-2">
            <Button
              variant="secondary"
              onClick={() => setShowCreate(false)}
              type="button"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={!roomName.trim() || !selectedDoc || creating}
            >
              {creating ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
