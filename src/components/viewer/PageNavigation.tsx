"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useViewerStore } from "@/stores/useViewerStore";

export default function PageNavigation() {
  const { currentPage, totalPages, mode, setCurrentPage } = useViewerStore();

  function goToPrev() {
    if (currentPage <= 1) return;

    if (mode === "flip") {
      const w = window as unknown as Record<string, () => void>;
      w.__lioraFlipPrev?.();
    } else if (mode === "normal") {
      const scrollTo = (window as unknown as Record<string, (page: number) => void>)
        .__lioraScrollToPage;
      if (scrollTo) scrollTo(currentPage - 1);
      setCurrentPage(currentPage - 1);
    } else {
      setCurrentPage(currentPage - 1);
    }
  }

  function goToNext() {
    if (currentPage >= totalPages) return;

    if (mode === "flip") {
      const w = window as unknown as Record<string, () => void>;
      w.__lioraFlipNext?.();
    } else if (mode === "normal") {
      const scrollTo = (window as unknown as Record<string, (page: number) => void>)
        .__lioraScrollToPage;
      if (scrollTo) scrollTo(currentPage + 1);
      setCurrentPage(currentPage + 1);
    } else {
      setCurrentPage(currentPage + 1);
    }
  }

  if (totalPages === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 glass-card px-4 py-2">
      <button
        onClick={goToPrev}
        disabled={currentPage <= 1}
        className="w-8 h-8 flex items-center justify-center rounded-full bg-muted hover:bg-gray-200 transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronLeft size={18} />
      </button>

      <span className="text-sm tabular-nums min-w-[60px] text-center font-medium">
        {currentPage} / {totalPages}
      </span>

      <button
        onClick={goToNext}
        disabled={currentPage >= totalPages}
        className="w-8 h-8 flex items-center justify-center rounded-full bg-muted hover:bg-gray-200 transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
