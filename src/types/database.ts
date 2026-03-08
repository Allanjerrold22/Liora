export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  document_id: string;
  page_number: number;
  scroll_position: number | null;
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  document_id: string;
  scheduled_for: string;
  sent_at: string | null;
  is_cancelled: boolean;
  created_at: string;
}
