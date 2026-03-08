"use client";

import { useState, useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import { Trash2 } from "lucide-react";
import type { Annotation } from "@/types/annotation";

interface AnnotationPopoverProps {
  annotation: Annotation | null;
  position: { x: number; y: number } | null;
  onSave: (content: string) => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function AnnotationPopover({
  annotation,
  position,
  onSave,
  onDelete,
  onClose,
}: AnnotationPopoverProps) {
  const [content, setContent] = useState(annotation?.content ?? "");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContent(annotation?.content ?? "");
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [annotation]);

  if (!position) return null;

  return (
    <div
      className="fixed z-50 glass-modal p-3 w-64 shadow-xl"
      style={{ left: position.x, top: position.y }}
    >
      <textarea
        ref={inputRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add a note..."
        className="w-full text-sm p-2 bg-muted rounded-xl resize-none outline-none min-h-[60px]"
        rows={3}
      />
      <div className="flex items-center justify-between mt-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          className="text-red-400 hover:text-red-500"
        >
          <Trash2 size={14} />
        </Button>
        <div className="flex gap-1.5">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={() => onSave(content)}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
