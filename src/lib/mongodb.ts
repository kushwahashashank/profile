import { Collection, MongoClient, ObjectId } from "mongodb";

export interface MessageReply {
  sender?: "admin" | "user";
  body: string;
  sentAt: Date;
  delivered: boolean;
  messageId?: string;
}

export interface ContactMessageDoc {
  _id?: ObjectId;
  name: string;
  email: string;
  message: string;
  status: "unread" | "read" | "replied";
  createdAt: Date;
  replies: MessageReply[];
  threadMessageIds?: string[];
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function encodePart(value: string): string {
  try {
    return decodeURIComponent(value) === value
      ? encodeURIComponent(value)
      : value;
  } catch {
    return encodeURIComponent(value);
  }
}

function sanitizeMongoUri(rawUri: string): string {
  const trimmed = rawUri.trim();
  const schemeMatch = /^(mongodb(?:\+srv)?:\/\/)(.+)$/.exec(trimmed);
  if (!schemeMatch) return trimmed;

  const [, scheme, rest] = schemeMatch;
  const hostMatch =
    /^(.+)@([a-zA-Z0-9.-]+(?::\d+)?(?:,[a-zA-Z0-9.-]+(?::\d+)?)*(?:\/.*|\?.*)?)$/.exec(
      rest
    );
  if (!hostMatch) return trimmed;

  const [, userInfo, hostAndRest] = hostMatch;
  const colonIdx = userInfo.indexOf(":");
  if (colonIdx === -1) return trimmed;

  const rawUser = userInfo.slice(0, colonIdx);
  const rawPass = userInfo.slice(colonIdx + 1);

  if (
    rawUser === "<db_username>" ||
    rawPass === "<db_password>" ||
    (rawPass.startsWith("<") && rawPass.endsWith(">"))
  ) {
    throw new Error(
      "MONGODB_URI still contains <db_username> or <db_password> placeholders (or < > brackets). Replace them with your actual Atlas credentials in .env.local."
    );
  }

  return `${scheme}${encodePart(rawUser)}:${encodePart(rawPass)}@${hostAndRest}`;
}

function getClientPromise(): Promise<MongoClient> {
  const rawUri = process.env.MONGODB_URI;
  if (!rawUri) {
    throw new Error(
      "MONGODB_URI is not configured. Add it to your .env.local file."
    );
  }

  const uri = sanitizeMongoUri(rawUri);

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  return global._mongoClientPromise;
}

export async function getMessagesCollection(): Promise<
  Collection<ContactMessageDoc>
> {
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB || "portfolio";
  return client.db(dbName).collection<ContactMessageDoc>("messages");
}
