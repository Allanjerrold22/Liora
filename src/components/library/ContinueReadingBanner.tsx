"use client";

import { BookOpen, X, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import type { Document } from "@/types/document";

interface ContinueReadingBannerProps {
  document: Document;
  page: number;
  totalPages: number | null;
  onDismiss: () => void;
}

export default function ContinueReadingBanner({
  document,
  page,
  totalPages,
  onDismiss,
}: ContinueReadingBannerProps) {
  const router = useRouter();
  const progress = totalPages && totalPages > 0 ? Math.round((page / totalPages) * 100) : null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="w-full mb-4 rounded-2xl border border-gray-100 bg-white shadow-sm px-5 py-4 flex items-center gap-4"
      >
        {/* Icon */}
        <div className="w-10 h-10 rounded-xl bg-gray-950 flex items-center justify-center shrink-0">
          <BookOpen size={18} className="text-white" strokeWidth={1.8} />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground font-medium mb-0.5">Continue where you left off</p>
          <p className="text-sm font-semibold truncate">{document.name}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <div className="flex-1 h-1 rounded-full bg-gray-100 max-w-[140px]">
              {progress !== null && (
                <div
                  className="h-1 rounded-full bg-gray-800 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              )}
            </div>
            <span className="text-[11px] text-muted-foreground tabular-nums">
              Page {page}{totalPages ? ` of ${totalPages}` : ""}
              {progress !== null ? ` · ${progress}%` : ""}
            </span>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => router.push(`/viewer/${document.id}`)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-950 text-white text-sm font-medium hover:bg-gray-800 transition-colors cursor-pointer shrink-0"
        >
          Continue
          <ArrowRight size={14} />
        </button>

        {/* Dismiss */}
        <button
          onClick={onDismiss}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors cursor-pointer shrink-0"
          aria-label="Dismiss"
        >
          <X size={15} className="text-muted-foreground" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
