"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { validateFile, getFileNameWithoutExtension } from "@/lib/utils/fileValidation";

interface DropZoneProps {
  onFileAccepted: (file: File, name: string) => void;
}

export default function DropZone({ onFileAccepted }: DropZoneProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setError(null);
      const file = acceptedFiles[0];
      if (!file) return;

      const result = validateFile(file);
      if (!result.valid) {
        setError(result.error);
        return;
      }

      const name = getFileNameWithoutExtension(file.name);
      onFileAccepted(file, name);
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/epub+zip": [".epub"],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative w-full border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200",
        isDragActive
          ? "border-primary bg-muted/50 scale-[1.01]"
          : "border-border-light hover:border-gray-300 hover:bg-muted/30",
        error && "border-red-300"
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-3">
        {isDragActive ? (
          <>
            <FileText size={40} className="text-primary" strokeWidth={1.5} />
            <p className="text-sm font-medium text-primary">Drop your file here</p>
          </>
        ) : (
          <>
            <Upload size={40} className="text-muted-foreground" strokeWidth={1.5} />
            <div>
              <p className="text-sm font-medium text-gray-700">
                Drag & drop a PDF or EPUB file
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                or click to browse (max 50MB)
              </p>
            </div>
          </>
        )}
      </div>
      {error && <p className="text-xs text-red-500 mt-3">{error}</p>}
    </div>
  );
}
