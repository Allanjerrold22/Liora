export interface Room {
  id: string;
  name: string;
  document_id: string;
  owner_id: string;
  invite_code: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RoomMember {
  id: string;
  room_id: string;
  user_id: string;
  role: "owner" | "member";
  current_page: number;
  last_seen_at: string;
  joined_at: string;
  profile?: {
    display_name: string | null;
    avatar_url: string | null;
    email: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}
