"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Copy, Check } from "lucide-react";

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  inviteLink: string;
}

export default function InviteModal({ isOpen, onClose, inviteLink }: InviteModalProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite Friends">
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          Share this link with friends to invite them to the room:
        </p>
        <div className="flex gap-2">
          <input
            readOnly
            value={inviteLink}
            className="flex-1 px-3 py-2 text-sm bg-muted rounded-xl outline-none font-mono text-xs"
          />
          <Button size="sm" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
