"use client";

import { Trash2, MoreVertical, BookOpen, Pencil } from "lucide-react";
import type { Document } from "@/types/document";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import dynamic from "next/dynamic";

const PDFThumbnail = dynamic(() => import("./PDFThumbnail"), { ssr: false });

const COVER_COLORS = [
  ["#1a1a2e", "#16213e"],
  ["#0f2027", "#203a43"],
  ["#1a0533", "#2d1b69"],
  ["#0d1b2a", "#1b4332"],
  ["#2d0320", "#1a001f"],
  ["#0a0a0a", "#1c1c1c"],
  ["#1e1b4b", "#312e81"],
  ["#1c1917", "#292524"],
];

function getCoverColor(id: string): string[] {
  const index =
    id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % COVER_COLORS.length;
  return COVER_COLORS[index];
}

interface DocumentCardProps {
  document: Document;
  onDelete?: (id: string) => void;
  onRename?: (id: string, name: string) => void;
  signedUrl?: string | null;
  bookmarkPage?: number;
}

export default function DocumentCard({
  document,
  onDelete,
  onRename,
  signedUrl,
  bookmarkPage,
}: DocumentCardProps) {
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);
  const [coverColors] = useState(() => getCoverColor(document.id));

  const progress =
    bookmarkPage && document.page_count && document.page_count > 0
      ? Math.min(Math.round((bookmarkPage / document.page_count) * 100), 100)
      : null;

  function handleCoverClick() {
    router.push(`/viewer/${document.id}`);
  }

  return (
    <div className="group relative select-none" style={{ perspective: "800px" }}>
      {/* Book cover — clickable */}
      <div
        className="cursor-pointer relative transition-transform duration-300 ease-out group-hover:-translate-y-2"
        style={{ transformStyle: "preserve-3d" }}
        onClick={handleCoverClick}
      >
        {/* Spine */}
        <div
          className="absolute left-0 top-0 bottom-0 w-4 rounded-l-sm z-10"
          style={{
            background: `linear-gradient(180deg, ${coverColors[0]}ee, ${coverColors[1]}ee)`,
            boxShadow: "inset -2px 0 4px rgba(0,0,0,0.4), 2px 0 6px rgba(0,0,0,0.3)",
          }}
        />

        {/* Book cover */}
        <div
          className="ml-3 rounded-r-lg overflow-hidden relative"
          style={{
            aspectRatio: "2/3",
            boxShadow:
              "4px 4px 16px rgba(0,0,0,0.22), 1px 1px 4px rgba(0,0,0,0.14), -1px 0 0 rgba(255,255,255,0.04)",
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${coverColors[0]} 0%, ${coverColors[1]} 100%)`,
            }}
          />

          {signedUrl && document.file_type === "pdf" && (
            <div className="absolute inset-0 z-10">
              <PDFThumbnail signedUrl={signedUrl} width={200} height={280} />
            </div>
          )}

          {document.file_type === "epub" && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-3">
              <span className="text-white/30 text-[10px] font-medium uppercase tracking-widest mb-2">EPUB</span>
              <span className="text-white/80 text-xs font-semibold text-center leading-tight line-clamp-3">
                {document.name}
              </span>
            </div>
          )}

          {/* Progress bar on cover (minimal) */}
          {progress !== null && progress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 z-20 px-2 pb-2">
              <div className="h-0.5 w-full rounded-full bg-black/30">
                <div
                  className="h-0.5 rounded-full bg-white/70 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Hover sheen */}
          <div
            className="absolute inset-0 z-30 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background:
                "linear-gradient(120deg, rgba(255,255,255,0.07) 0%, transparent 50%, rgba(255,255,255,0.03) 100%)",
            }}
          />
        </div>

        <div
          className="absolute -bottom-3 left-3 right-0 h-4 rounded-full opacity-40 blur-md transition-opacity group-hover:opacity-60"
          style={{ background: coverColors[1] }}
        />
      </div>

      {/* Details below card */}
      <div className="mt-3 flex items-start justify-between gap-2 min-w-0">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate" title={document.name}>
            {document.name}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {document.file_type.toUpperCase()}
            {document.page_count ? ` · ${document.page_count}p` : ""}
            {progress !== null ? ` · ${progress}% read` : ""}
          </p>
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors cursor-pointer shrink-0 text-muted-foreground hover:text-gray-700"
          aria-label="Options"
        >
          <MoreVertical size={16} />
        </button>
      </div>

      {/* Context menu */}
      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={(e) => { e.stopPropagation(); setShowMenu(false); }}
          />
          <div
            className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-border-light py-1 z-50 min-w-[160px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-1.5 border-b border-border-light mb-1">
              <p className="text-xs font-medium truncate max-w-[140px]">{document.name}</p>
              <p className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(document.created_at), { addSuffix: true })}
              </p>
            </div>
            <button
              onClick={() => {
                setShowMenu(false);
                router.push(`/viewer/${document.id}`);
              }}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-muted w-full cursor-pointer"
            >
              <BookOpen size={14} />
              Open
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(false);
                onRename?.(document.id, document.name);
              }}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-muted w-full cursor-pointer"
            >
              <Pencil size={14} />
              Rename
            </button>
            <div className="border-t border-border-light mt-1 pt-1">
              <button
                onClick={() => {
                  setShowMenu(false);
                  onDelete?.(document.id);
                }}
                className="flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 w-full cursor-pointer"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
