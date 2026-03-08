"use client";

import React, { useCallback, useRef, useState, useEffect } from "react";
import HTMLFlipBook from "react-pageflip";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { useViewerStore } from "@/stores/useViewerStore";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

interface PDFFlipViewProps {
  fileUrl: string;
}

const FlipPage = React.forwardRef<HTMLDivElement, { pageNumber: number; width: number }>(
  ({ pageNumber, width }, ref) => {
    return (
      <div ref={ref} className="bg-white">
        <Page
          pageNumber={pageNumber}
          width={width}
          renderAnnotationLayer={false}
          renderTextLayer={false}
        />
      </div>
    );
  }
);
FlipPage.displayName = "FlipPage";

export default function PDFFlipView({ fileUrl }: PDFFlipViewProps) {
  const { setCurrentPage, setTotalPages, totalPages } = useViewerStore();
  const flipBookRef = useRef<unknown>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 650 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateDimensions = () => {
      const containerWidth = container.clientWidth;
      const pageWidth = Math.min(Math.floor(containerWidth / 2) - 20, 500);
      const pageHeight = Math.floor(pageWidth * 1.294); // Letter ratio
      setDimensions({ width: pageWidth, height: pageHeight });
    };

    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setTotalPages(numPages);
    },
    [setTotalPages]
  );

  const onFlip = useCallback(
    (e: { data: number }) => {
      setCurrentPage(e.data + 1);
    },
    [setCurrentPage]
  );

  // Expose flip controls for PageNavigation
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    w.__lioraFlipNext = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (flipBookRef.current as any)?.pageFlip()?.flipNext();
    };
    w.__lioraFlipPrev = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (flipBookRef.current as any)?.pageFlip()?.flipPrev();
    };
    return () => {
      delete w.__lioraFlipNext;
      delete w.__lioraFlipPrev;
    };
  });

  return (
    <div ref={containerRef} className="flex items-center justify-center py-8">
      <Document file={fileUrl} onLoadSuccess={onDocumentLoadSuccess}>
        {totalPages > 0 && (
          <HTMLFlipBook
            ref={flipBookRef}
            width={dimensions.width}
            height={dimensions.height}
            size="stretch"
            minWidth={300}
            maxWidth={600}
            minHeight={400}
            maxHeight={800}
            showCover={true}
            mobileScrollSupport={true}
            flippingTime={800}
            useMouseEvents={true}
            onFlip={onFlip}
            className="shadow-lg"
            style={{}}
            startPage={0}
            drawShadow={true}
            maxShadowOpacity={0.3}
            usePortrait={false}
            startZIndex={0}
            autoSize={true}
            clickEventForward={true}
            swipeDistance={30}
            showPageCorners={true}
            disableFlipByClick={false}
          >
            {Array.from({ length: totalPages }, (_, i) => (
              <FlipPage key={i} pageNumber={i + 1} width={dimensions.width} />
            ))}
          </HTMLFlipBook>
        )}
      </Document>
    </div>
  );
}
