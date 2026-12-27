import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import { syncIncomingReplies } from "@/lib/imapSync";
import { getMessagesCollection } from "@/lib/mongodb";

export async function GET(request: NextRequest) {
  const { authorized, passwordConfigured } = verifyAdminAuth(request);
  if (!authorized) {
    return NextResponse.json(
      { error: "Unauthorized. Invalid admin password." },
      { status: 401 }
    );
  }

  try {
    // Sync incoming email replies from IMAP inbox when configured
    const syncResult = await syncIncomingReplies();

    const collection = await getMessagesCollection();
    const docs = await collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    const messages = docs.map((doc) => ({
      id: doc._id?.toString() || "",
      name: doc.name,
      email: doc.email,
      message: doc.message,
      status: doc.status,
      createdAt: doc.createdAt.toISOString(),
      replies: (doc.replies || []).map((r) => ({
        sender: r.sender || "admin",
        body: r.body,
        sentAt: new Date(r.sentAt).toISOString(),
        delivered: Boolean(r.delivered),
      })),
    }));

    return NextResponse.json({
      messages,
      passwordConfigured,
      syncResult,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to load messages";
    const status = message.includes("MONGODB_URI") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
