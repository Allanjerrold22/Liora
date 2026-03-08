export interface Document {
  id: string;
  user_id: string;
  name: string;
  original_filename: string;
  storage_path: string;
  file_type: "pdf" | "epub";
  page_count: number | null;
  file_size_bytes: number | null;
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
}
