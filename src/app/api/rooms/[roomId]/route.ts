import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("rooms")
    .select(`
      *,
      documents(id, name, file_type, storage_path),
      room_members(
        id, user_id, role, current_page, last_seen_at,
        profiles(display_name, avatar_url, email)
      )
    `)
    .eq("id", roomId)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  // Generate signed URL for the document if user is a member
  const isMember = data.room_members.some(
    (m: { user_id: string }) => m.user_id === user.id
  );
  if (!isMember) {
    return NextResponse.json({ error: "Not a member" }, { status: 403 });
  }

  let signedUrl = null;
  if (data.documents?.storage_path) {
    const { data: urlData } = await supabase.storage
      .from("documents")
      .createSignedUrl(data.documents.storage_path, 3600);
    signedUrl = urlData?.signedUrl;
  }

  return NextResponse.json({ ...data, signed_url: signedUrl });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase
    .from("rooms")
    .update({ is_active: false })
    .eq("id", roomId)
    .eq("owner_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
