"use client";

import { cn } from "@/lib/utils/cn";
import type { Annotation } from "@/types/annotation";

interface HighlightRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface HighlightLayerProps {
  annotations: Annotation[];
  pageNumber: number;
  onSelect?: (annotation: Annotation) => void;
}

export default function HighlightLayer({ annotations, pageNumber, onSelect }: HighlightLayerProps) {
  const highlights = annotations.filter(
    (a) => a.page_number === pageNumber && a.type === "highlight"
  );

  if (highlights.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-[5]">
      {highlights.map((h) => {
        // Prefer multi-rect data from selection_data, fall back to single x/y/width/height
        const selData = h.selection_data as { rects?: HighlightRect[] } | null;
        const rects: HighlightRect[] =
          selData?.rects && selData.rects.length > 0
            ? selData.rects
            : [
                {
                  x: h.x_percent ?? 0,
                  y: h.y_percent ?? 0,
                  width: h.width_percent ?? 10,
                  height: h.height_percent ?? 2,
                },
              ];

        return rects.map((rect, idx) => (
          <div
            key={`${h.id}-${idx}`}
            className={cn(
              "absolute rounded-[2px] transition-opacity",
              onSelect ? "pointer-events-auto cursor-pointer hover:opacity-60" : ""
            )}
            style={{
              left: `${rect.x}%`,
              top: `${rect.y}%`,
              width: `${rect.width}%`,
              height: `${rect.height}%`,
              backgroundColor: h.color,
              opacity: 0.38,
            }}
            onClick={(e) => {
              if (!onSelect) return;
              e.stopPropagation();
              onSelect(h);
            }}
            title={
              (h.selection_data as { selectedText?: string } | null)?.selectedText ?? undefined
            }
          />
        ));
      })}
    </div>
  );
}
