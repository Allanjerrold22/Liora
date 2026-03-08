"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { useAnnotationStore } from "@/stores/useAnnotationStore";
import { cn } from "@/lib/utils/cn";
import type { SelectionData } from "./PDFNormalView";

export interface HighlightConfirmData {
  color: string;
  content: string;
  rects: SelectionData["rects"];
  selectedText: string;
  pageNumber: number;
}

interface SelectionPopoverProps {
  selection: SelectionData;
  onConfirm: (data: HighlightConfirmData) => void;
  onCancel: () => void;
}

export default function SelectionPopover({
  selection,
  onConfirm,
  onCancel,
}: SelectionPopoverProps) {
  const { colors, selectedColor, setSelectedColor } = useAnnotationStore();
  const [note, setNote] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 60);
  }, []);

  // Close on outside click
  useEffect(() => {
    function handleMouseDown(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onCancel();
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [onCancel]);

  function handleConfirm() {
    window.getSelection()?.removeAllRanges();
    onConfirm({
      color: selectedColor,
      content: note,
      rects: selection.rects,
      selectedText: selection.selectedText,
      pageNumber: selection.pageNumber,
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
    }
    if (e.key === "Escape") {
      onCancel();
    }
  }

  // Position: below the selection, constrained to viewport
  const POPOVER_W = 280;
  const POPOVER_H = 100;
  const GAP = 8;

  const rawLeft = selection.screenX;
  const rawTop = selection.screenY + GAP;

  const left = Math.min(Math.max(rawLeft, 8), window.innerWidth - POPOVER_W - 8);
  const top =
    rawTop + POPOVER_H > window.innerHeight
      ? selection.screenY - POPOVER_H - GAP
      : rawTop;

  return (
    <div
      ref={popoverRef}
      className="fixed z-50 bg-white rounded-2xl shadow-xl border border-border-light p-3 flex flex-col gap-2"
      style={{ left, top, width: POPOVER_W }}
    >
      {/* Selected text preview */}
      <p className="text-[11px] text-muted-foreground italic truncate border-l-2 pl-2" style={{ borderColor: selectedColor }}>
        &ldquo;{selection.selectedText.slice(0, 80)}{selection.selectedText.length > 80 ? "…" : ""}&rdquo;
      </p>

      {/* Color row */}
      <div className="flex items-center gap-1.5">
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedColor(c)}
            className={cn(
              "w-4 h-4 rounded-full border-2 transition-transform cursor-pointer",
              selectedColor === c ? "border-gray-700 scale-125" : "border-transparent hover:scale-110"
            )}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>

      {/* Note input */}
      <div className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a note… (optional)"
          className="flex-1 text-xs px-2.5 py-1.5 bg-muted rounded-lg outline-none focus:ring-1 focus:ring-primary/20"
        />
        <button
          onClick={handleConfirm}
          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors cursor-pointer shrink-0"
        >
          <Check size={12} />
          Mark
        </button>
        <button
          onClick={onCancel}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors cursor-pointer text-muted-foreground"
          aria-label="Cancel"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
