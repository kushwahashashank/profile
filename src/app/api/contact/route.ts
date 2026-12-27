import { NextRequest, NextResponse } from "next/server";
import { getMessagesCollection } from "@/lib/mongodb";
import { sendAdminNotificationEmail } from "@/lib/mailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function resolveAdminUrl(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return `${configured.replace(/\/$/, "")}/admin`;
  }
  const proto = request.headers.get("x-forwarded-proto") || "http";
  const host = request.headers.get("host") || "localhost:3000";
  return `${proto}://${host}/admin`;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      message?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: "Please enter your name (2–120 characters)." },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email) || email.length > 200) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 5 || message.length > 4000) {
      return NextResponse.json(
        { error: "Please write a message (5–4000 characters)." },
        { status: 400 }
      );
    }

    const collection = await getMessagesCollection();
    const doc = {
      name,
      email,
      message,
      status: "unread" as const,
      createdAt: new Date(),
      replies: [],
    };

    const result = await collection.insertOne(doc);
    const messageId = result.insertedId.toString();

    let emailNotified = false;
    let notifyWarning: string | undefined;

    try {
      const mailResult = await sendAdminNotificationEmail({
        name,
        email,
        message,
        messageId,
        adminUrl: resolveAdminUrl(request),
      });
      emailNotified = mailResult.sent;
      if (!mailResult.sent) {
        notifyWarning = mailResult.reason;
      }
    } catch (mailErr) {
      notifyWarning =
        mailErr instanceof Error
          ? mailErr.message
          : "Failed to send notification email";
    }

    return NextResponse.json(
      {
        ok: true,
        id: messageId,
        emailNotified,
        notifyWarning,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to store message";
    const status = message.includes("MONGODB_URI") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
