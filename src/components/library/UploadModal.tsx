"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { FileText, Loader2 } from "lucide-react";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (name: string) => void;
  defaultName: string;
  fileType: string;
  isUploading: boolean;
}

export default function UploadModal({
  isOpen,
  onClose,
  onConfirm,
  defaultName,
  fileType,
  isUploading,
}: UploadModalProps) {
  const [name, setName] = useState(defaultName);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim()) onConfirm(name.trim());
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add to Library">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center gap-3 p-3 bg-muted rounded-xl">
          <FileText size={20} className="text-muted-foreground shrink-0" />
          <span className="text-xs text-muted-foreground uppercase font-medium">{fileType}</span>
        </div>

        <Input
          id="doc-name"
          label="Document name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter a name"
          autoFocus
          required
        />

        <div className="flex gap-2 mt-2">
          <Button variant="secondary" onClick={onClose} type="button" className="flex-1" disabled={isUploading}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={!name.trim() || isUploading}>
            {isUploading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Uploading...
              </>
            ) : (
              "Add"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
