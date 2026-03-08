"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { FileText } from "lucide-react";
import type { Document } from "@/types/document";

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, documentId: string) => Promise<void>;
  documents: Document[];
}

export default function CreateRoomModal({
  isOpen,
  onClose,
  onCreate,
  documents,
}: CreateRoomModalProps) {
  const [name, setName] = useState("");
  const [selectedDoc, setSelectedDoc] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !selectedDoc) return;
    setCreating(true);
    await onCreate(name, selectedDoc);
    setName("");
    setSelectedDoc("");
    setCreating(false);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Room">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          id="room-name"
          label="Room name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Book club"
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
          <Button variant="secondary" onClick={onClose} type="button" className="flex-1">
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1"
            disabled={!name.trim() || !selectedDoc || creating}
          >
            {creating ? "Creating..." : "Create"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
