"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { useViewerStore } from "@/stores/useViewerStore";
import { useAnnotationStore } from "@/stores/useAnnotationStore";
import AnnotationLayer from "./AnnotationLayer";
import HighlightLayer from "./HighlightLayer";
import MarginNote from "./MarginNote";
import type { Annotation } from "@/types/annotation";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export interface SelectionData {
  rects: Array<{ x: number; y: number; width: number; height: number }>;
  selectedText: string;
  pageNumber: number;
  /** Screen position of the bottom of the selection bounding box (for popover placement) */
  screenY: number;
  screenX: number;
}

interface PDFNormalViewProps {
  fileUrl: string;
  annotations?: Annotation[];
  onDeleteAnnotation?: (id: string) => void;
  onUpdateAnnotation?: (id: string, content: string) => Promise<void>;
  onSelectAnnotation?: (annotation: Annotation) => void;
  onTextSelect?: (data: SelectionData) => void;
}

export default function PDFNormalView({
  fileUrl,
  annotations = [],
  onDeleteAnnotation,
  onUpdateAnnotation,
  onSelectAnnotation,
  onTextSelect,
}: PDFNormalViewProps) {
  const { currentPage, setCurrentPage, setTotalPages, totalPages, zoom } = useViewerStore();
  const { isAnnotating } = useAnnotationStore();
  const [containerWidth, setContainerWidth] = useState(800);
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setContainerWidth(entry.contentRect.width);
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]) {
          const pageNum = Number(visible[0].target.getAttribute("data-page"));
          if (pageNum) setCurrentPage(pageNum);
        }
      },
      { threshold: 0.5 }
    );

    pageRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [totalPages, setCurrentPage]);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setTotalPages(numPages);
    },
    [setTotalPages]
  );

  function scrollToPage(page: number) {
    const el = pageRefs.current.get(page);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => {
    (window as unknown as Record<string, unknown>).__lioraScrollToPage = scrollToPage;
    return () => {
      delete (window as unknown as Record<string, unknown>).__lioraScrollToPage;
    };
  });

  const baseWidth = Math.min(containerWidth - 48, 900);
  const pageWidth = Math.round(baseWidth * zoom);

  // Handle text selection for highlight annotations
  const handleMouseUp = useCallback(() => {
    if (!isAnnotating || !onTextSelect) return;

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;

    const selectedText = selection.toString().trim();
    if (!selectedText) return;

    const range = selection.getRangeAt(0);
    const rawRects = Array.from(range.getClientRects());
    if (rawRects.length === 0) return;

    // Find which page div the selection falls in
    let targetPageNum = currentPage;
    let pageEl: HTMLDivElement | null = null;
    pageRefs.current.forEach((el, num) => {
      if (el.contains(range.commonAncestorContainer)) {
        targetPageNum = num;
        pageEl = el;
      }
    });
    if (!pageEl) return;

    const pageBounds = (pageEl as HTMLDivElement).getBoundingClientRect();
    if (pageBounds.width === 0 || pageBounds.height === 0) return;

    // Convert each client rect to page-relative percentages
    const rects = rawRects
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => ({
        x: ((r.left - pageBounds.left) / pageBounds.width) * 100,
        y: ((r.top - pageBounds.top) / pageBounds.height) * 100,
        width: (r.width / pageBounds.width) * 100,
        height: (r.height / pageBounds.height) * 100,
      }));

    if (rects.length === 0) return;

    // Bottom of the last rect in screen coords for popover placement
    const allBottom = rawRects.map((r) => r.bottom);
    const allLeft = rawRects.map((r) => r.left);
    const screenY = Math.max(...allBottom);
    const screenX = Math.min(...allLeft);

    onTextSelect({ rects, selectedText, pageNumber: targetPageNum, screenY, screenX });
  }, [isAnnotating, onTextSelect, currentPage]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("mouseup", handleMouseUp);
    return () => el.removeEventListener("mouseup", handleMouseUp);
  }, [handleMouseUp]);

  const pageHeight = Math.round(pageWidth * 1.294);

  return (
    <div ref={containerRef} className="flex gap-4 py-4">
      {/* Left: PDF pages column */}
      <div className="flex flex-col items-center gap-6 flex-1 min-w-0">
        <Document file={fileUrl} onLoadSuccess={onDocumentLoadSuccess} loading={null}>
          {Array.from({ length: totalPages }, (_, i) => {
            const pageNum = i + 1;
            const visible =
              pageNum >= currentPage - 2 && pageNum <= currentPage + 2;

            return (
              <div
                key={pageNum}
                ref={(el) => {
                  if (el) pageRefs.current.set(pageNum, el);
                }}
                data-page={pageNum}
                className="relative mb-6"
                style={{ minHeight: visible ? undefined : pageHeight }}
              >
                {visible && (
                  <>
                    <Page
                      pageNumber={pageNum}
                      width={pageWidth}
                      renderAnnotationLayer
                      renderTextLayer
                      className="shadow-sm rounded-lg overflow-hidden"
                    />
                    <HighlightLayer
                      annotations={annotations}
                      pageNumber={pageNum}
                      onSelect={onSelectAnnotation}
                    />
                    <AnnotationLayer
                      annotations={annotations}
                      pageNumber={pageNum}
                      containerWidth={pageWidth}
                      containerHeight={pageHeight}
                      onDelete={onDeleteAnnotation ?? (() => {})}
                      onSelect={onSelectAnnotation ?? (() => {})}
                    />
                  </>
                )}
              </div>
            );
          })}
        </Document>
      </div>

      {/* Right: Margin notes column */}
      <div className="w-52 shrink-0 hidden lg:block">
        {Array.from({ length: totalPages }, (_, i) => {
          const pageNum = i + 1;
          const visible =
            pageNum >= currentPage - 2 && pageNum <= currentPage + 2;
          const hasHighlights = annotations.some(
            (a) => a.page_number === pageNum && a.type === "highlight"
          );

          if (!visible && !hasHighlights) return null;

          return (
            <div
              key={pageNum}
              className="relative mb-6"
              style={{ height: pageHeight }}
            >
              <MarginNote
                annotations={annotations}
                pageNumber={pageNum}
                pageHeight={pageHeight}
                onUpdate={onUpdateAnnotation ?? (async () => {})}
                onDelete={async (id) => { onDeleteAnnotation?.(id); }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
