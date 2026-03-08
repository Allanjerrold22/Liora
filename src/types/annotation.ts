export interface Annotation {
  id: string;
  document_id: string;
  user_id: string;
  page_number: number;
  type: "highlight" | "note";
  color: string;
  content: string | null;
  x_percent: number | null;
  y_percent: number | null;
  width_percent: number | null;
  height_percent: number | null;
  selection_data: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}
