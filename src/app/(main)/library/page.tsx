"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";
import DropZone from "@/components/library/DropZone";
import UploadModal from "@/components/library/UploadModal";
import DocumentGrid from "@/components/library/DocumentGrid";
import ContinueReadingBanner from "@/components/library/ContinueReadingBanner";
import DeleteConfirmModal from "@/components/library/DeleteConfirmModal";
import RenameModal from "@/components/library/RenameModal";
import PageTransition from "@/components/layout/PageTransition";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";
import NotificationDropdown from "@/components/ui/NotificationDropdown";
import type { Document } from "@/types/document";
import { getFileExtension } from "@/lib/utils/fileValidation";

type SortKey = "newest" | "oldest" | "name_asc" | "name_desc" | "pages";
type FilterType = "all" | "pdf" | "epub";

const SORT_LABELS: Record<SortKey, string> = {
  newest: "Newest first",
  oldest: "Oldest first",
  name_asc: "Name A–Z",
  name_desc: "Name Z–A",
  pages: "Page count",
};

const DISMISSED_KEY = "liora_continue_dismissed";

export default function LibraryPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [bookmarks, setBookmarks] = useState<Record<string, number>>({});
  const [lastRead, setLastRead] = useState<{ doc: Document; page: number } | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [defaultName, setDefaultName] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Document | null>(null);
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  const dropzoneRef = useRef<HTMLDivElement>(null);

  const supabase = createClient();
  const { success, error: toastError } = useToast();

  // Close sort dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setShowSortMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchDocuments = useCallback(async () => {
    const { data } = await supabase
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false });

    if (!data) { setLoading(false); return; }
    setDocuments(data);

    // Signed URLs + bookmarks in parallel
    const [urlEntries, bookmarkEntries] = await Promise.all([
      Promise.all(
        data.map(async (doc: Document) => {
          const { data: urlData } = await supabase.storage
            .from("documents")
            .createSignedUrl(doc.storage_path, 3600);
          return [doc.id, urlData?.signedUrl ?? ""] as [string, string];
        })
      ),
      (async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [] as [string, number][];
        const { data: bms } = await supabase
          .from("bookmarks")
          .select("document_id, page_number")
          .eq("user_id", user.id);
        return (bms ?? []).map((b: { document_id: string; page_number: number }) => [b.document_id, b.page_number] as [string, number]);
      })(),
    ]);

    const urlMap = Object.fromEntries(urlEntries);
    const bmMap = Object.fromEntries(bookmarkEntries);

    setSignedUrls(urlMap);
    setBookmarks(bmMap);

    // Find most recently read document (highest bookmark updated_at)
    if (!sessionStorage.getItem(DISMISSED_KEY)) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: recentBm } = await supabase
          .from("bookmarks")
          .select("document_id, page_number, updated_at")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
          .limit(1)
          .single();

        if (recentBm) {
          const doc = data.find((d: Document) => d.id === recentBm.document_id);
          if (doc) setLastRead({ doc, page: recentBm.page_number });
        }
      }
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Derived filtered + sorted list
  const filteredDocuments = useMemo(() => {
    let list = [...documents];

    if (filterType !== "all") list = list.filter((d) => d.file_type === filterType);

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((d) => d.name.toLowerCase().includes(q));
    }

    list.sort((a, b) => {
      switch (sort) {
        case "oldest": return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "name_asc": return a.name.localeCompare(b.name);
        case "name_desc": return b.name.localeCompare(a.name);
        case "pages": return (b.page_count ?? 0) - (a.page_count ?? 0);
        default: return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return list;
  }, [documents, search, sort, filterType]);

  function handleFileAccepted(file: File, name: string) {
    setSelectedFile(file);
    setDefaultName(name);
    setModalOpen(true);
  }

  function scrollToDropzone() {
    dropzoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => dropzoneRef.current?.click(), 400);
  }

  async function handleUploadConfirm(name: string) {
    if (!selectedFile) return;
    setIsUploading(true);

    try {
      const res = await fetch("/api/upload/signed-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: selectedFile.name,
          contentType: selectedFile.type,
          fileSize: selectedFile.size,
        }),
      });

      if (!res.ok) throw new Error("Failed to get upload URL");
      const { path, token } = await res.json();

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .uploadToSignedUrl(path, token, selectedFile);

      if (uploadError) throw uploadError;

      const docRes = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          original_filename: selectedFile.name,
          storage_path: path,
          file_type: getFileExtension(selectedFile.name),
          file_size_bytes: selectedFile.size,
        }),
      });

      if (!docRes.ok) throw new Error("Failed to create document");

      setModalOpen(false);
      setSelectedFile(null);
      success(`"${name}" added to your library`);
      fetchDocuments();
    } catch (err) {
      console.error("Upload error:", err);
      toastError("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  function promptDelete(id: string) {
    const doc = documents.find((d) => d.id === id);
    if (doc) setDeleteTarget(doc);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const name = deleteTarget.name;
    await fetch(`/api/documents/${deleteTarget.id}`, { method: "DELETE" });
    setDocuments((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    setSignedUrls((prev) => { const n = { ...prev }; delete n[deleteTarget.id]; return n; });
    setDeleteTarget(null);
    if (lastRead?.doc.id === deleteTarget.id) setLastRead(null);
    success(`"${name}" deleted`);
  }

  function promptRename(id: string, name: string) {
    setRenameTarget({ id, name });
  }

  async function confirmRename(newName: string) {
    if (!renameTarget) return;
    const res = await fetch(`/api/documents/${renameTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    if (res.ok) {
      setDocuments((prev) =>
        prev.map((d) => (d.id === renameTarget.id ? { ...d, name: newName } : d))
      );
      if (lastRead?.doc.id === renameTarget.id) {
        setLastRead((prev) => prev ? { ...prev, doc: { ...prev.doc, name: newName } } : null);
      }
      success(`Renamed to "${newName}"`);
    } else {
      toastError("Rename failed. Please try again.");
    }
    setRenameTarget(null);
  }

  function dismissBanner() {
    sessionStorage.setItem(DISMISSED_KEY, "1");
    setBannerDismissed(true);
    setLastRead(null);
  }

  const showBanner = lastRead && !bannerDismissed;
  const totalLabel = `${documents.length} document${documents.length !== 1 ? "s" : ""}`;
  const filteredLabel =
    filteredDocuments.length !== documents.length
      ? `${filteredDocuments.length} shown`
      : null;

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto">
        {/* Header row: My Library + Continue Reading banner + Notifications */}
        <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
          {/* Title + count */}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-literata), Georgia, serif" }}>My Library</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {totalLabel}
              {filteredLabel && <span className="ml-1 text-gray-400">· {filteredLabel}</span>}
            </p>
          </div>

          {/* Right side: banner + notification bell */}
          <div className="flex items-center gap-3 flex-wrap">
            {showBanner && (
              <div className="min-w-[280px] max-w-xl">
                <ContinueReadingBanner
                  document={lastRead.doc}
                  page={lastRead.page}
                  totalPages={lastRead.doc.page_count}
                  onDismiss={dismissBanner}
                />
              </div>
            )}
            <NotificationDropdown />
          </div>
        </div>

        {/* Drop zone */}
        <div ref={dropzoneRef}>
          <DropZone onFileAccepted={handleFileAccepted} />
        </div>

        {/* Search, Filter, Sort row — after drop zone */}
        <div className="flex items-center gap-2 mt-6 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents…"
              className="w-full pl-9 pr-4 py-2 text-sm bg-muted rounded-xl outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary border border-transparent transition-all"
            />
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-xl p-0.5">
            {(["all", "pdf", "epub"] as FilterType[]).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  filterType === type
                    ? "bg-white shadow-sm text-gray-900"
                    : "text-muted-foreground hover:text-gray-700"
                }`}
              >
                {type === "all" ? "All" : type.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="relative" ref={sortRef}>
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm bg-muted rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
            >
              <SlidersHorizontal size={14} className="text-muted-foreground" />
              <span className="text-xs font-medium">{SORT_LABELS[sort]}</span>
              <ChevronDown size={13} className="text-muted-foreground" />
            </button>
            {showSortMenu && (
              <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-border-light py-1 z-20 min-w-[160px]">
                {(Object.entries(SORT_LABELS) as [SortKey, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => { setSort(key); setShowSortMenu(false); }}
                    className={`w-full text-left px-3 py-2 text-sm transition-colors cursor-pointer ${
                      sort === key
                        ? "text-gray-900 font-medium bg-muted"
                        : "text-gray-600 hover:bg-muted"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Document grid */}
        <div className="mt-6">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex">
                    <div className="w-4 rounded-l-sm bg-gray-300" style={{ aspectRatio: "1/3" }} />
                    <div className="flex-1 rounded-r-lg bg-gray-200" style={{ aspectRatio: "2/3" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <DocumentGrid
              documents={filteredDocuments}
              signedUrls={signedUrls}
              bookmarks={bookmarks}
              onDelete={promptDelete}
              onRename={promptRename}
              onUploadClick={scrollToDropzone}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      <UploadModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setSelectedFile(null); }}
        onConfirm={handleUploadConfirm}
        defaultName={defaultName}
        fileType={selectedFile ? getFileExtension(selectedFile.name) : "pdf"}
        isUploading={isUploading}
      />

      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        documentName={deleteTarget?.name ?? ""}
      />

      <RenameModal
        isOpen={!!renameTarget}
        onClose={() => setRenameTarget(null)}
        onConfirm={confirmRename}
        currentName={renameTarget?.name ?? ""}
      />
    </PageTransition>
  );
}
