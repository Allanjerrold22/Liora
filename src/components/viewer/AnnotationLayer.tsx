"use client";

import { useCallback } from "react";
import { useAnnotationStore } from "@/stores/useAnnotationStore";
import type { Annotation } from "@/types/annotation";
import { MessageSquare, X } from "lucide-react";

interface AnnotationLayerProps {
  annotations: Annotation[];
  pageNumber: number;
  containerWidth: number;
  containerHeight: number;
  onDelete: (id: string) => void;
  onSelect: (annotation: Annotation) => void;
}

export default function AnnotationLayer({
  annotations,
  pageNumber,
  containerWidth,
  containerHeight,
  onDelete,
  onSelect,
}: AnnotationLayerProps) {
  const pageAnnotations = annotations.filter(
    (a) => a.page_number === pageNumber && a.type === "note"
  );

  if (pageAnnotations.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {pageAnnotations.map((ann) => (
        <div
          key={ann.id}
          className="absolute pointer-events-auto group"
          style={{
            left: `${(ann.x_percent ?? 0)}%`,
            top: `${(ann.y_percent ?? 0)}%`,
          }}
        >
          <button
            onClick={() => onSelect(ann)}
            className="w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer"
            style={{ backgroundColor: ann.color }}
          >
            <MessageSquare size={12} className="text-white" />
          </button>
          <button
            onClick={() => onDelete(ann.id)}
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <X size={10} />
          </button>
        </div>
      ))}
    </div>
  );
}
