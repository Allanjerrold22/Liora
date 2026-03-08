"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, ScrollText, Clock, UserPlus, Highlighter, Bell, ZoomIn, ZoomOut } from "lucide-react";
import { useViewerStore } from "@/stores/useViewerStore";
import { useAnnotationStore } from "@/stores/useAnnotationStore";
import { useReadingTimer } from "@/hooks/useReadingTimer";
import { cn } from "@/lib/utils/cn";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";

interface ViewerToolbarProps {
  showInvite?: boolean;
  documentId?: string;
  fileType?: string;
  onReminder?: () => void;
}

export default function ViewerToolbar({
  showInvite,
  documentId,
  fileType,
  onReminder,
}: ViewerToolbarProps) {
  const { mode, setMode, zoom, zoomIn, zoomOut, setZoom } = useViewerStore();
  const { selectedColor, setSelectedColor, colors, isAnnotating, setIsAnnotating } =
    useAnnotationStore();
  const { formatted } = useReadingTimer();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteRoomName, setInviteRoomName] = useState("");
  const [inviteCreating, setInviteCreating] = useState(false);
  const [inviteLink, setInviteLink] = useState("");

  const isPdf = fileType === "pdf";

  async function handleCreateRoom() {
    if (!inviteRoomName.trim() || !documentId) return;
    setInviteCreating(true);

    const res = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: inviteRoomName, document_id: documentId }),
    });

    if (res.ok) {
      const room = await res.json();
      setInviteLink(
        `${window.location.origin}/room/${room.id}?code=${room.invite_code}`
      );
    }
    setInviteCreating(false);
  }

  return (
    <>
      <div className="flex items-center gap-3 px-4 py-2 bg-white/90 backdrop-blur-sm border-b border-border-light flex-wrap">
        {/* Back to Library */}
        <Link
          href="/library"
          className="p-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer text-muted-foreground hover:text-gray-800"
          title="Back to Library"
          aria-label="Back to Library"
        >
          <ArrowLeft size={18} />
        </Link>

        <div className="w-px h-5 bg-border" />

        {/* Timer */}
        <div className="flex items-center gap-1.5 px-2 py-1 text-xs text-muted-foreground">
          <Clock size={14} />
          <span className="tabular-nums">{formatted}</span>
        </div>

        <div className="w-px h-5 bg-border" />

        {/* Mode toggle (PDF only) */}
        {isPdf && (
          <>
            <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5">
              <button
                onClick={() => setMode("normal")}
                className={cn(
                  "p-1.5 rounded-md transition-all cursor-pointer",
                  mode === "normal" ? "bg-white shadow-sm" : "hover:bg-white/50"
                )}
                title="Scroll view"
              >
                <ScrollText size={16} />
              </button>
              <button
                onClick={() => setMode("flip")}
                className={cn(
                  "p-1.5 rounded-md transition-all cursor-pointer",
                  mode === "flip" ? "bg-white shadow-sm" : "hover:bg-white/50"
                )}
                title="Flip view"
              >
                <BookOpen size={16} />
              </button>
            </div>
            <div className="w-px h-5 bg-border" />
          </>
        )}

        {/* Zoom controls (PDF normal view only) */}
        {isPdf && mode === "normal" && (
          <>
            <div className="flex items-center gap-1">
              <button
                onClick={zoomOut}
                disabled={zoom <= 0.5}
                className="p-1.5 rounded-md hover:bg-muted transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                title="Zoom out"
              >
                <ZoomOut size={16} />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="px-2 py-1 text-xs tabular-nums font-medium text-muted-foreground hover:text-gray-800 hover:bg-muted rounded-md transition-all cursor-pointer min-w-[44px] text-center"
                title="Reset zoom"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                onClick={zoomIn}
                disabled={zoom >= 3}
                className="p-1.5 rounded-md hover:bg-muted transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                title="Zoom in"
              >
                <ZoomIn size={16} />
              </button>
            </div>
            <div className="w-px h-5 bg-border" />
          </>
        )}

        {/* Annotate toggle */}
        <button
          onClick={() => setIsAnnotating(!isAnnotating)}
          className={cn(
            "p-1.5 rounded-md transition-all cursor-pointer",
            isAnnotating ? "bg-accent text-white" : "hover:bg-muted"
          )}
          title={isAnnotating ? "Stop annotating" : "Annotate"}
        >
          <Highlighter size={16} />
        </button>

        <div className="w-px h-5 bg-border" />

        {/* Color picker */}
        <div className="flex items-center gap-1.5">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setSelectedColor(color)}
              className={cn(
                "w-5 h-5 rounded-full transition-all cursor-pointer border-2",
                selectedColor === color
                  ? "border-gray-800 scale-110"
                  : "border-transparent hover:scale-110"
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        <div className="w-px h-5 bg-border" />

        {/* Remind me */}
        {onReminder && (
          <Button size="sm" variant="ghost" onClick={onReminder}>
            <Bell size={14} />
            Remind
          </Button>
        )}

        {showInvite && (
          <Button size="sm" onClick={() => setShowInviteModal(true)}>
            <UserPlus size={14} />
            Invite Friends
          </Button>
        )}
      </div>

      <Modal
        isOpen={showInviteModal}
        onClose={() => {
          setShowInviteModal(false);
          setInviteLink("");
          setInviteRoomName("");
        }}
        title="Invite Friends"
      >
        {inviteLink ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">Share this link with your friends:</p>
            <div className="flex gap-2">
              <input
                readOnly
                value={inviteLink}
                className="flex-1 px-3 py-2 text-sm bg-muted rounded-xl outline-none"
              />
              <Button
                size="sm"
                onClick={() => navigator.clipboard.writeText(inviteLink)}
              >
                Copy
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Create a reading room to invite friends to read together.
            </p>
            <Input
              id="room-name"
              label="Room name"
              value={inviteRoomName}
              onChange={(e) => setInviteRoomName(e.target.value)}
              placeholder="Book club"
            />
            <Button
              onClick={handleCreateRoom}
              disabled={!inviteRoomName.trim() || inviteCreating}
            >
              {inviteCreating ? "Creating..." : "Create & Get Link"}
            </Button>
          </div>
        )}
      </Modal>
    </>
  );
}
