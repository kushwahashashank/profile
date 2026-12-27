import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import { sendUserReplyEmail } from "@/lib/mailer";
import { getMessagesCollection } from "@/lib/mongodb";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { authorized } = verifyAdminAuth(request);
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid message ID" }, { status: 400 });
  }

  try {
    const body = (await request.json()) as { replyBody?: unknown };
    const replyBody =
      typeof body.replyBody === "string" ? body.replyBody.trim() : "";

    if (replyBody.length < 2 || replyBody.length > 5000) {
      return NextResponse.json(
        { error: "Reply must be between 2 and 5000 characters." },
        { status: 400 }
      );
    }

    const collection = await getMessagesCollection();
    const existing = await collection.findOne({ _id: new ObjectId(id) });

    if (!existing) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    const lastThreadId =
      existing.threadMessageIds?.[existing.threadMessageIds.length - 1];

    const mailResult = await sendUserReplyEmail({
      toEmail: existing.email,
      toName: existing.name,
      originalMessage: existing.message,
      replyBody,
      inReplyTo: lastThreadId,
    });

    if (!mailResult.sent) {
      return NextResponse.json(
        {
          error:
            mailResult.reason ||
            "SMTP credentials are missing. Configure SMTP_HOST, SMTP_USER, and SMTP_PASS.",
        },
        { status: 503 }
      );
    }

    const replyRecord = {
      sender: "admin" as const,
      body: replyBody,
      sentAt: new Date(),
      delivered: true,
      ...(mailResult.messageId ? { messageId: mailResult.messageId } : {}),
    };

    await collection.updateOne(
      { _id: new ObjectId(id) },
      {
        $push: { replies: replyRecord },
        ...(mailResult.messageId
          ? { $addToSet: { threadMessageIds: mailResult.messageId } }
          : {}),
        $set: { status: "replied" },
      }
    );

    return NextResponse.json({
      ok: true,
      reply: {
        sender: replyRecord.sender,
        body: replyRecord.body,
        sentAt: replyRecord.sentAt.toISOString(),
        delivered: replyRecord.delivered,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send reply email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
