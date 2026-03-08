"use client";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { AlertTriangle } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  documentName: string;
}

export default function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  documentName,
}: DeleteConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col items-center text-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">
          <AlertTriangle size={22} className="text-red-500" strokeWidth={1.8} />
        </div>
        <div>
          <h3 className="text-base font-semibold text-gray-900">Delete document?</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-xs">
            <span className="font-medium text-gray-700">&ldquo;{documentName}&rdquo;</span> will be
            permanently removed. This can&apos;t be undone.
          </p>
        </div>
        <div className="flex gap-2 w-full pt-1">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} className="flex-1">
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}
