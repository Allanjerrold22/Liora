import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();

  // Get due reminders
  const { data: reminders, error } = await supabase
    .from("reminders")
    .select(`
      id, user_id, document_id, scheduled_for,
      profiles(email, display_name),
      documents(name),
      bookmarks(page_number)
    `)
    .lte("scheduled_for", new Date().toISOString())
    .is("sent_at", null)
    .eq("is_cancelled", false)
    .limit(50);

  if (error || !reminders) {
    return NextResponse.json({ error: "Failed to fetch reminders" }, { status: 500 });
  }

  let sent = 0;

  for (const reminder of reminders) {
    const profile = reminder.profiles as unknown as { email: string; display_name: string | null };
    const document = reminder.documents as unknown as { name: string };
    const bookmark = reminder.bookmarks as unknown as { page_number: number } | null;

    try {
      await resend.emails.send({
        from: "Liora Studio <noreply@liora.app>",
        to: profile.email,
        subject: `Continue reading: ${document.name}`,
        html: `
          <div style="font-family: Inter, system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
            <h2 style="font-size: 20px; font-weight: 600; margin-bottom: 8px;">
              Hey${profile.display_name ? ` ${profile.display_name}` : ""},
            </h2>
            <p style="color: #737373; font-size: 14px; line-height: 1.6;">
              You left off reading <strong>${document.name}</strong>
              ${bookmark ? ` on page ${bookmark.page_number}` : ""}.
              Ready to pick up where you stopped?
            </p>
            <p style="margin-top: 24px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "https://liora.app"}/viewer/${reminder.document_id}"
                style="background: #171717; color: white; padding: 10px 24px; border-radius: 12px; text-decoration: none; font-size: 14px; font-weight: 500;">
                Continue Reading
              </a>
            </p>
          </div>
        `,
      });

      await supabase
        .from("reminders")
        .update({ sent_at: new Date().toISOString() })
        .eq("id", reminder.id);

      sent++;
    } catch (err) {
      console.error(`Failed to send reminder ${reminder.id}:`, err);
    }
  }

  return NextResponse.json({ sent, total: reminders.length });
}
