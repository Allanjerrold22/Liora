"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useViewerStore } from "@/stores/useViewerStore";
import { useAnnotationStore } from "@/stores/useAnnotationStore";
import { useAnnotations } from "@/hooks/useAnnotations";
import { useReadingPosition } from "@/hooks/useReadingPosition";
import ViewerToolbar from "@/components/viewer/ViewerToolbar";
import PageNavigation from "@/components/viewer/PageNavigation";
import AnnotationPopover from "@/components/viewer/AnnotationPopover";
import SelectionPopover from "@/components/viewer/SelectionPopover";
import PageTransition from "@/components/layout/PageTransition";
import type { Annotation } from "@/types/annotation";
import type { SelectionData } from "@/components/viewer/PDFNormalView";
import type { HighlightConfirmData } from "@/components/viewer/SelectionPopover";

const PDFNormalView = dynamic(() => import("@/components/viewer/PDFNormalView"), {
  ssr: false,
  loading: () => <ViewerSkeleton />,
});

const PDFFlipView = dynamic(() => import("@/components/viewer/PDFFlipView"), {
  ssr: false,
  loading: () => <ViewerSkeleton />,
});

const EPUBView = dynamic(() => import("@/components/viewer/EPUBView"), {
  ssr: false,
  loading: () => <ViewerSkeleton />,
});

interface DocumentData {
  id: string;
  name: string;
  file_type: string;
  signed_url: string;
}

export default function ViewerPage() {
  const params = useParams();
  const documentId = params.documentId as string;
  const [doc, setDoc] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
  const { mode, currentPage, reset } = useViewerStore();
  const { selectedColor, isAnnotating } = useAnnotationStore();
  const { annotations, addAnnotation, updateAnnotation, deleteAnnotation } =
    useAnnotations(documentId);
  const [selectedAnnotation, setSelectedAnnotation] = useState<Annotation | null>(null);
  const [popoverPos, setPopoverPos] = useState<{ x: number; y: number } | null>(null);
  const [showReminder, setShowReminder] = useState(false);
  const [reminderDate, setReminderDate] = useState("");
  const [pendingSelection, setPendingSelection] = useState<SelectionData | null>(null);

  const handleTextSelect = useCallback((data: SelectionData) => {
    setPendingSelection(data);
  }, []);

  const handleHighlightConfirm = useCallback(
    async (data: HighlightConfirmData) => {
      setPendingSelection(null);
      const firstRect = data.rects[0];
      await addAnnotation({
        document_id: documentId,
        page_number: data.pageNumber,
        type: "highlight",
        color: data.color,
        content: data.content || null,
        x_percent: firstRect?.x ?? 0,
        y_percent: firstRect?.y ?? 0,
        width_percent: firstRect?.width ?? 10,
        height_percent: firstRect?.height ?? 2,
        selection_data: {
          rects: data.rects,
          selectedText: data.selectedText,
        },
      });
    },
    [documentId, addAnnotation]
  );

  useReadingPosition(documentId);

  useEffect(() => {
    reset();
    async function fetchDoc() {
      const res = await fetch(`/api/documents/${documentId}`);
      if (res.ok) {
        const data = await res.json();
        setDoc(data);
      }
      setLoading(false);
    }
    fetchDoc();
  }, [documentId, reset]);

  const handlePageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isAnnotating || !doc) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

      addAnnotation({
        document_id: documentId,
        page_number: currentPage,
        type: "note",
        color: selectedColor,
        content: "",
        x_percent: xPercent,
        y_percent: yPercent,
        width_percent: null,
        height_percent: null,
        selection_data: null,
      });

      setPopoverPos({ x: e.clientX, y: e.clientY });
    },
    [isAnnotating, doc, documentId, currentPage, selectedColor, addAnnotation]
  );

  async function handleSetReminder() {
    if (!reminderDate) return;
    await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        document_id: documentId,
        scheduled_for: new Date(reminderDate).toISOString(),
      }),
    });
    setShowReminder(false);
    setReminderDate("");
  }

  if (loading) return <ViewerSkeleton />;
  if (!doc) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">Document not found</p>
      </div>
    );
  }

  const isEpub = doc.file_type === "epub";

  return (
    <>
      {/* Toolbar: pinned to top of the viewer layout's flex column */}
      <div className="shrink-0 z-20">
        <ViewerToolbar
          showInvite
          documentId={documentId}
          fileType={doc.file_type}
          onReminder={() => setShowReminder(true)}
        />
      </div>

      {/* Reading area: the only thing that scrolls */}
      <div className="flex-1 overflow-auto px-4 py-4">
        <PageTransition>
          <div
            className="max-w-5xl mx-auto relative"
            onClick={handlePageClick}
          >
            {doc.file_type === "pdf" && mode === "normal" && (
              <PDFNormalView
                fileUrl={doc.signed_url}
                annotations={annotations}
                onDeleteAnnotation={deleteAnnotation}
                onUpdateAnnotation={async (id, content) => { await updateAnnotation(id, { content }); }}
                onSelectAnnotation={(ann) => {
                  setSelectedAnnotation(ann);
                  setPopoverPos({ x: window.innerWidth / 2, y: 200 });
                }}
                onTextSelect={handleTextSelect}
              />
            )}
            {doc.file_type === "pdf" && mode === "flip" && (
              <PDFFlipView fileUrl={doc.signed_url} />
            )}
            {isEpub && <EPUBView fileUrl={doc.signed_url} />}
          </div>
        </PageTransition>
      </div>

      <PageNavigation />

      {pendingSelection && (
        <SelectionPopover
          selection={pendingSelection}
          onConfirm={handleHighlightConfirm}
          onCancel={() => {
            window.getSelection()?.removeAllRanges();
            setPendingSelection(null);
          }}
        />
      )}

      {selectedAnnotation && popoverPos && (
        <AnnotationPopover
          annotation={selectedAnnotation}
          position={popoverPos}
          onSave={async (content) => {
            await updateAnnotation(selectedAnnotation.id, { content });
            setSelectedAnnotation(null);
            setPopoverPos(null);
          }}
          onDelete={async () => {
            await deleteAnnotation(selectedAnnotation.id);
            setSelectedAnnotation(null);
            setPopoverPos(null);
          }}
          onClose={() => {
            setSelectedAnnotation(null);
            setPopoverPos(null);
          }}
        />
      )}

      {showReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            onClick={() => setShowReminder(false)}
          />
          <div className="relative glass-modal p-6 w-full max-w-sm mx-4">
            <h3 className="text-lg font-semibold mb-4">Set a Reading Reminder</h3>
            <p className="text-sm text-muted-foreground mb-3">
              We&apos;ll email you to continue reading &ldquo;{doc.name}&rdquo; from page {currentPage}.
            </p>
            <input
              type="datetime-local"
              value={reminderDate}
              onChange={(e) => setReminderDate(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-muted rounded-xl outline-none mb-4"
              min={new Date().toISOString().slice(0, 16)}
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowReminder(false)}
                className="flex-1 px-4 py-2 text-sm bg-muted rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSetReminder}
                disabled={!reminderDate}
                className="flex-1 px-4 py-2 text-sm bg-primary text-white rounded-xl hover:bg-primary-hover transition-colors disabled:opacity-50 cursor-pointer"
              >
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ViewerSkeleton() {
  return (
    <div className="max-w-6xl mx-auto animate-pulse">
      <div className="h-10 bg-muted rounded-xl w-80 mb-4" />
      <div className="h-[60vh] bg-muted rounded-xl" />
    </div>
  );
}
