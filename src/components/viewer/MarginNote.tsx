"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import type { Annotation } from "@/types/annotation";
import AnnotationPopover from "./AnnotationPopover";

interface MarginNoteProps {
  annotations: Annotation[];
  pageNumber: number;
  pageHeight: number; // rendered page height in px, for absolute positioning
  onUpdate: (id: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function MarginNote({
  annotations,
  pageNumber,
  pageHeight,
  onUpdate,
  onDelete,
}: MarginNoteProps) {
  const [selected, setSelected] = useState<Annotation | null>(null);
  const [popoverPos, setPopoverPos] = useState<{ x: number; y: number } | null>(null);

  const highlights = annotations.filter(
    (a) => a.page_number === pageNumber && a.type === "highlight"
  );

  if (highlights.length === 0) return null;

  return (
    <>
      <div className="relative w-full h-full">
        {highlights.map((ann) => {
          const selData = ann.selection_data as {
            rects?: Array<{ y: number }>;
            selectedText?: string;
          } | null;

          // Align to the first rect's y position
          const yPercent = selData?.rects?.[0]?.y ?? ann.y_percent ?? 0;
          const topPx = (yPercent / 100) * pageHeight;
          const snippet = selData?.selectedText
            ? selData.selectedText.slice(0, 60) + (selData.selectedText.length > 60 ? "…" : "")
            : "";
          const hasNote = ann.content && ann.content.trim().length > 0;

          return (
            <div
              key={ann.id}
              className="absolute left-2 right-2 group"
              style={{ top: topPx }}
            >
              <button
                onClick={(e) => {
                  setSelected(ann);
                  setPopoverPos({ x: e.clientX - 280, y: e.clientY });
                }}
                className="w-full text-left"
              >
                <div
                  className="rounded-lg px-2 py-1.5 text-[11px] leading-snug border transition-all cursor-pointer hover:shadow-md"
                  style={{
                    borderLeftColor: ann.color,
                    borderLeftWidth: 3,
                    borderTopColor: "transparent",
                    borderRightColor: "transparent",
                    borderBottomColor: "transparent",
                    backgroundColor: `${ann.color}18`,
                  }}
                >
                  {snippet && (
                    <p className="text-muted-foreground italic truncate mb-0.5">{snippet}</p>
                  )}
                  {hasNote ? (
                    <p className="text-gray-700 font-medium truncate">{ann.content}</p>
                  ) : (
                    <p className="text-muted-foreground/60 flex items-center gap-1">
                      <MessageSquare size={10} />
                      Add a note…
                    </p>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {selected && popoverPos && (
        <AnnotationPopover
          annotation={selected}
          position={popoverPos}
          onSave={async (content) => {
            await onUpdate(selected.id, content);
            setSelected(null);
            setPopoverPos(null);
          }}
          onDelete={async () => {
            await onDelete(selected.id);
            setSelected(null);
            setPopoverPos(null);
          }}
          onClose={() => {
            setSelected(null);
            setPopoverPos(null);
          }}
        />
      )}
    </>
  );
}
