const ALLOWED_TYPES = {
  "application/pdf": "pdf",
  "application/epub+zip": "epub",
} as const;

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export type AllowedFileType = (typeof ALLOWED_TYPES)[keyof typeof ALLOWED_TYPES];

export function validateFile(file: File): { valid: true; fileType: AllowedFileType } | { valid: false; error: string } {
  if (!Object.keys(ALLOWED_TYPES).includes(file.type)) {
    return { valid: false, error: "Only PDF and EPUB files are supported" };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: "File size must be under 50MB" };
  }

  return { valid: true, fileType: ALLOWED_TYPES[file.type as keyof typeof ALLOWED_TYPES] };
}

export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}

export function getFileNameWithoutExtension(filename: string): string {
  const parts = filename.split(".");
  if (parts.length > 1) parts.pop();
  return parts.join(".");
}
