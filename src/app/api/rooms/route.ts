import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get rooms where user is owner or member
  const { data, error } = await supabase
    .from("rooms")
    .select(`
      *,
      documents(name, file_type),
      room_members!inner(user_id)
    `)
    .eq("room_members.user_id", user.id)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, document_id } = await request.json();

  if (!name || !document_id) {
    return NextResponse.json({ error: "name and document_id required" }, { status: 400 });
  }

  // Create room
  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .insert({ name, document_id, owner_id: user.id })
    .select()
    .single();

  if (roomError) {
    return NextResponse.json({ error: roomError.message }, { status: 500 });
  }

  // Add owner as member
  await supabase.from("room_members").insert({
    room_id: room.id,
    user_id: user.id,
    role: "owner",
  });

  return NextResponse.json(room, { status: 201 });
}
