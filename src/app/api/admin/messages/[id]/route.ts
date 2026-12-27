import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import { getMessagesCollection } from "@/lib/mongodb";

export async function PATCH(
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
    const body = (await request.json()) as { status?: unknown };
    const status = body.status;
    if (status !== "unread" && status !== "read" && status !== "replied") {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const collection = await getMessagesCollection();
    const res = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status } }
    );

    if (res.matchedCount === 0) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, status });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to update status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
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
    const collection = await getMessagesCollection();
    const res = await collection.deleteOne({ _id: new ObjectId(id) });

    if (res.deletedCount === 0) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to delete message";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
