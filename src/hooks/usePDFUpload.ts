"use client";

import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { getFileExtension } from "@/lib/utils/fileValidation";

interface UploadResult {
  id: string;
  name: string;
}

export function usePDFUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const supabase = createClient();

  const upload = useCallback(
    async (file: File, name: string): Promise<UploadResult | null> => {
      setIsUploading(true);
      setProgress(10);

      try {
        const res = await fetch("/api/upload/signed-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            contentType: file.type,
            fileSize: file.size,
          }),
        });

        if (!res.ok) throw new Error("Failed to get upload URL");
        const { path, token } = await res.json();
        setProgress(30);

        const { error: uploadError } = await supabase.storage
          .from("documents")
          .uploadToSignedUrl(path, token, file);

        if (uploadError) throw uploadError;
        setProgress(70);

        const docRes = await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            original_filename: file.name,
            storage_path: path,
            file_type: getFileExtension(file.name),
            file_size_bytes: file.size,
          }),
        });

        if (!docRes.ok) throw new Error("Failed to create document");
        setProgress(100);

        return await docRes.json();
      } catch (err) {
        console.error("Upload error:", err);
        return null;
      } finally {
        setIsUploading(false);
        setProgress(0);
      }
    },
    [supabase]
  );

  return { upload, isUploading, progress };
}
