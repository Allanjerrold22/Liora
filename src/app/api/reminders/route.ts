import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { document_id, scheduled_for } = await request.json();

  if (!document_id || !scheduled_for) {
    return NextResponse.json({ error: "document_id and scheduled_for required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("reminders")
    .insert({
      user_id: user.id,
      document_id,
      scheduled_for,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
