"use client";

import type { Document } from "@/types/document";
import DocumentCard from "./DocumentCard";
import EmptyLibrary from "./EmptyLibrary";

interface DocumentGridProps {
  documents: Document[];
  signedUrls: Record<string, string>;
  bookmarks: Record<string, number>;
  onDelete?: (id: string) => void;
  onRename?: (id: string, name: string) => void;
  onUploadClick?: () => void;
}

export default function DocumentGrid({
  documents,
  signedUrls,
  bookmarks,
  onDelete,
  onRename,
  onUploadClick,
}: DocumentGridProps) {
  if (documents.length === 0) {
    return <EmptyLibrary onUploadClick={onUploadClick ?? (() => {})} />;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
      {documents.map((doc) => (
        <DocumentCard
          key={doc.id}
          document={doc}
          onDelete={onDelete}
          onRename={onRename}
          signedUrl={signedUrls[doc.id] ?? null}
          bookmarkPage={bookmarks[doc.id]}
        />
      ))}
    </div>
  );
}
