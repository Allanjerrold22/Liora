"use client";

import { Library, Upload } from "lucide-react";

interface EmptyLibraryProps {
  onUploadClick: () => void;
}

export default function EmptyLibrary({ onUploadClick }: EmptyLibraryProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-5">
        <Library size={28} className="text-muted-foreground" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold text-gray-900 mb-1.5">Your library is empty</h3>
      <p className="text-sm text-muted-foreground max-w-xs mb-6">
        Add PDFs or EPUBs to start reading, highlighting, and sharing with friends.
      </p>
      <button
        onClick={onUploadClick}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-950 text-white text-sm font-medium hover:bg-gray-800 transition-colors cursor-pointer"
      >
        <Upload size={15} />
        Upload your first document
      </button>
    </div>
  );
}
