import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { getMessagesCollection } from "@/lib/mongodb";

interface ImapConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
}

function getImapConfig(): ImapConfig | null {
  const user =
    process.env.IMAP_USER || process.env.SMTP_USER || "iiitu20104@gmail.com";
  const pass = process.env.IMAP_PASS || process.env.SMTP_PASS;
  const host =
    process.env.IMAP_HOST ||
    (process.env.SMTP_HOST?.includes("gmail") ? "imap.gmail.com" : "");
  const port = Number(process.env.IMAP_PORT || "993");

  if (!host || !user || !pass) {
    return null;
  }

  return { host, port, user, pass };
}

function stripQuotedReply(rawText: string): string {
  const lines = rawText.replace(/\r\n/g, "\n").split("\n");
  const cleanLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    // Stop at Gmail / Apple Mail / standard reply quote markers
    if (/^On .+ wrote:$/i.test(trimmed)) break;
    if (/^On .+ at .+ wrote:$/i.test(trimmed)) break;
    if (trimmed === "--- Original message ---") break;
    if (trimmed.startsWith("-----Original Message-----")) break;
    if (trimmed.startsWith(">")) break;
    cleanLines.push(line);
  }

  return cleanLines.join("\n").trim();
}

export async function syncIncomingReplies(): Promise<{
  synced: number;
  configured: boolean;
  error?: string;
}> {
  const cfg = getImapConfig();
  if (!cfg) {
    return { synced: 0, configured: false };
  }

  const client = new ImapFlow({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 993,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    logger: false,
  });

  let synced = 0;

  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");

    try {
      const collection = await getMessagesCollection();
      const allDocs = await collection
        .find({})
        .sort({ createdAt: -1 })
        .limit(100)
        .toArray();

      if (allDocs.length === 0) {
        return { synced: 0, configured: true };
      }

      const knownMessageIds = new Set<string>();
      for (const doc of allDocs) {
        for (const r of doc.replies || []) {
          if (r.messageId) knownMessageIds.add(r.messageId);
        }
      }

      const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      const uids = await client.search({ since });
      if (!uids || uids.length === 0) {
        return { synced: 0, configured: true };
      }

      // Inspect up to the newest 80 messages from the last 14 days
      const recentUids = uids.slice(-80);

      for await (const msg of client.fetch(recentUids, { source: true })) {
        if (!msg.source) continue;
        const parsed = await simpleParser(msg.source);

        const emailMsgId = parsed.messageId?.trim();
        if (!emailMsgId || knownMessageIds.has(emailMsgId)) continue;

        const fromEmail =
          parsed.from?.value?.[0]?.address?.trim().toLowerCase() || "";
        if (!fromEmail || fromEmail === cfg.user.toLowerCase()) continue;

        const inReplyTo = parsed.inReplyTo?.trim() || "";
        const references = Array.isArray(parsed.references)
          ? parsed.references
          : parsed.references
            ? [parsed.references]
            : [];
        const refSet = new Set(
          [inReplyTo, ...references].filter(Boolean).map((s) => s.trim())
        );

        // 1. Match directly via Message-ID headers (In-Reply-To / References)
        let targetDoc = allDocs.find((doc) => {
          const threadIds = [
            ...(doc.threadMessageIds || []),
            ...(doc.replies || []).map((r) => r.messageId).filter(Boolean),
          ];
          return threadIds.some((id) => id && refSet.has(id.trim()));
        });

        // 2. Fallback match by sender email + reply subject
        const subject = parsed.subject || "";
        if (
          !targetDoc &&
          /your message to abhishek kushwaha|portfolio/i.test(subject)
        ) {
          targetDoc = allDocs.find(
            (doc) => doc.email.trim().toLowerCase() === fromEmail
          );
        }

        if (!targetDoc?._id) continue;

        const body = stripQuotedReply(parsed.text || "");
        if (!body) continue;

        const replyRecord = {
          sender: "user" as const,
          body,
          sentAt: parsed.date || new Date(),
          delivered: true,
          messageId: emailMsgId,
        };

        await collection.updateOne(
          { _id: targetDoc._id },
          {
            $push: { replies: replyRecord },
            $addToSet: { threadMessageIds: emailMsgId },
            $set: { status: "unread" },
          }
        );

        knownMessageIds.add(emailMsgId);
        synced += 1;
      }
    } finally {
      lock.release();
    }

    await client.logout();
    return { synced, configured: true };
  } catch (err) {
    try {
      await client.logout();
    } catch {
      // Ignore cleanup errors
    }
    return {
      synced,
      configured: true,
      error: err instanceof Error ? err.message : "IMAP sync error",
    };
  }
}
