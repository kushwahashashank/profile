"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  Moon,
  RefreshCw,
  Send,
  Sun,
  Trash2,
} from "lucide-react";

interface ReplyRecord {
  sender?: "admin" | "user";
  body: string;
  sentAt: string;
  delivered: boolean;
}

interface AdminMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: "unread" | "read" | "replied";
  createdAt: string;
  replies: ReplyRecord[];
}

function AdminInboxContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id");

  const [isDark, setIsDark] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);
  const [passwordConfigured, setPasswordConfigured] = useState(true);
  const [authError, setAuthError] = useState("");

  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(initialId);
  const [filter, setFilter] = useState<"all" | "unread" | "replied">("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [syncNote, setSyncNote] = useState("");

  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyStatus, setReplyStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("theme");
    const dark = savedTheme === "dark";
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);

    const savedPass = window.sessionStorage.getItem("admin_password") || "";
    setPassword(savedPass);
  }, []);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("theme", next ? "dark" : "light");
  }

  const fetchMessages = useCallback(
    async (adminPass: string) => {
      setLoading(true);
      setLoadError("");
      setAuthError("");

      try {
        const res = await fetch("/api/admin/messages", {
          headers: adminPass ? { "x-admin-password": adminPass } : {},
        });

        const data = (await res.json()) as {
          messages?: AdminMessage[];
          passwordConfigured?: boolean;
          syncResult?: { synced: number; configured: boolean; error?: string };
          error?: string;
        };

        if (res.status === 401) {
          setNeedsAuth(true);
          if (adminPass) {
            setAuthError(data.error || "Invalid admin password.");
          }
          setLoading(false);
          return;
        }

        if (!res.ok) {
          setLoadError(data.error || "Failed to load messages.");
          setLoading(false);
          return;
        }

        const list = data.messages || [];
        setNeedsAuth(false);
        setPasswordConfigured(Boolean(data.passwordConfigured));
        setMessages(list);
        if (data.syncResult?.error) {
          setSyncNote(`IMAP sync note: ${data.syncResult.error}`);
        } else if (data.syncResult && data.syncResult.synced > 0) {
          setSyncNote(
            `Synced ${data.syncResult.synced} new email ${
              data.syncResult.synced === 1 ? "reply" : "replies"
            }`
          );
        } else {
          setSyncNote("");
        }

        if (initialId && list.some((m) => m.id === initialId)) {
          setSelectedId(initialId);
        } else if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
        }
      } catch {
        setLoadError("Network error while fetching messages.");
      } finally {
        setLoading(false);
      }
    },
    [initialId, selectedId]
  );

  useEffect(() => {
    const savedPass = window.sessionStorage.getItem("admin_password") || "";
    fetchMessages(savedPass);
  }, [fetchMessages]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    window.sessionStorage.setItem("admin_password", passwordInput);
    setPassword(passwordInput);
    await fetchMessages(passwordInput);
  }

  function handleLogout() {
    window.sessionStorage.removeItem("admin_password");
    setPassword("");
    setPasswordInput("");
    setMessages([]);
    setNeedsAuth(true);
  }

  async function handleSelectMessage(msg: AdminMessage) {
    setSelectedId(msg.id);
    setReplyStatus(null);
    setReplyText("");

    if (msg.status === "unread") {
      try {
        await fetch(`/api/admin/messages/${msg.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(password ? { "x-admin-password": password } : {}),
          },
          body: JSON.stringify({ status: "read" }),
        });
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, status: "read" } : m))
        );
      } catch {
        // Non-blocking
      }
    }
  }

  async function handleSendReply(e: FormEvent) {
    e.preventDefault();
    if (!selectedMessage || !replyText.trim() || sendingReply) return;

    setSendingReply(true);
    setReplyStatus(null);

    try {
      const res = await fetch(
        `/api/admin/messages/${selectedMessage.id}/reply`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(password ? { "x-admin-password": password } : {}),
          },
          body: JSON.stringify({ replyBody: replyText.trim() }),
        }
      );

      const data = (await res.json()) as {
        reply?: ReplyRecord;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setReplyStatus({
          type: "error",
          text: data.error || "Failed to send reply.",
        });
        return;
      }

      const savedReply = data.reply;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === selectedMessage.id
            ? {
                ...m,
                status: "replied",
                replies: [...m.replies, savedReply],
              }
            : m
        )
      );
      setReplyText("");
      setReplyStatus({
        type: "success",
        text: `Reply emailed to ${selectedMessage.email}`,
      });
    } catch {
      setReplyStatus({
        type: "error",
        text: "Network error while sending reply.",
      });
    } finally {
      setSendingReply(false);
    }
  }

  async function handleDeleteMessage(id: string) {
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
        headers: password ? { "x-admin-password": password } : {},
      });
      if (res.ok) {
        const nextList = messages.filter((m) => m.id !== id);
        setMessages(nextList);
        if (selectedId === id) {
          setSelectedId(nextList[0]?.id || null);
        }
      }
    } catch {
      // Ignore error cleanly
    }
  }

  const filteredMessages = messages.filter((m) => {
    if (filter === "unread") return m.status === "unread";
    if (filter === "replied") return m.status === "replied";
    return true;
  });

  const selectedMessage =
    messages.find((m) => m.id === selectedId) || filteredMessages[0] || null;

  const unreadCount = messages.filter((m) => m.status === "unread").length;

  return (
    <div className="min-h-screen paper-depth-bg text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 paper-grain"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-5">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-inkMuted hover:text-accent transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Portfolio
            </Link>
            <span className="text-inkSubtle">/</span>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-ink">
              Admin Inbox
            </h1>
            {unreadCount > 0 && (
              <span className="rounded-full border border-accent px-2.5 py-0.5 font-mono text-[11px] text-accent">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {!needsAuth && (
              <button
                type="button"
                onClick={() => fetchMessages(password)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ink/20 paper-surface px-3 py-1.5 font-mono text-xs text-inkMuted hover:border-accent hover:text-accent transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            )}

            {passwordConfigured && !needsAuth && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ink/20 paper-surface px-3 py-1.5 font-mono text-xs text-inkMuted hover:border-accent hover:text-accent transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Lock
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to paper light mode" : "Switch to dark mode"}
              className="flex h-8 w-8 items-center justify-center rounded-full text-inkMuted hover:text-accent transition-colors"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {!passwordConfigured && !needsAuth && !loadError && (
          <div className="mt-4 rounded-lg border border-accent/40 paper-surface px-4 py-2.5 font-mono text-xs text-accent">
            Notice: ADMIN_PASSWORD is not set in environment variables. Set
            ADMIN_PASSWORD in .env.local before deploying to production.
          </div>
        )}

        {syncNote && !needsAuth && !loadError && (
          <div className="mt-3 rounded-lg border border-ink/20 paper-surface px-4 py-2 font-mono text-xs text-inkMuted">
            {syncNote}
          </div>
        )}

        {/* Password Gate */}
        {needsAuth ? (
          <div className="mx-auto mt-16 max-w-sm rounded-2xl border border-ink/20 paper-surface p-7 text-center">
            <Lock className="mx-auto h-6 w-6 text-accent" />
            <h2 className="mt-3 font-display text-2xl font-bold text-ink">
              Admin Access
            </h2>
            <p className="mt-1.5 text-sm text-inkMuted">
              Enter your admin password to view and reply to messages.
            </p>

            <form onSubmit={handleLogin} className="mt-5 space-y-3">
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Admin password"
                aria-label="Admin password"
                className="w-full rounded-lg border border-ink/25 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-inkSubtle focus:border-accent focus:outline-none"
              />
              {authError && (
                <p className="font-mono text-xs text-accent">{authError}</p>
              )}
              <button
                type="submit"
                className="w-full rounded-lg border border-accent bg-accent py-2.5 font-mono text-xs uppercase tracking-widest text-paper hover:opacity-90"
              >
                Unlock Inbox
              </button>
            </form>
          </div>
        ) : loadError ? (
          <div className="mt-10 rounded-2xl border border-accent/50 paper-surface p-6 text-center">
            <p className="font-mono text-sm text-accent">{loadError}</p>
            <p className="mt-2 text-xs text-inkMuted">
              Ensure MONGODB_URI is configured in .env.local and MongoDB is
              reachable.
            </p>
          </div>
        ) : loading ? (
          <div className="mt-16 text-center font-mono text-sm text-inkMuted">
            Loading messages...
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Sidebar: Message List */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs">
                {(["all", "unread", "replied"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`rounded-md border px-3 py-1 uppercase tracking-wider transition-colors ${
                      filter === tab
                        ? "border-accent text-accent font-semibold"
                        : "border-ink/15 text-inkSubtle hover:text-ink"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {filteredMessages.length === 0 ? (
                <div className="rounded-2xl border border-ink/15 paper-surface p-8 text-center text-sm text-inkMuted">
                  No messages in this view yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredMessages.map((msg) => {
                    const active = selectedMessage?.id === msg.id;
                    return (
                      <button
                        key={msg.id}
                        type="button"
                        onClick={() => handleSelectMessage(msg)}
                        className={`w-full rounded-xl paper-surface p-4 text-left transition-colors ${
                          active
                            ? "border-2 border-accent"
                            : "border border-ink/15 hover:border-accent/60"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-base font-bold text-ink">
                            {msg.name}
                          </span>
                          <span
                            className={`font-mono text-[10px] uppercase tracking-wider ${
                              msg.status === "unread"
                                ? "text-accent font-semibold"
                                : "text-inkSubtle"
                            }`}
                          >
                            {msg.status}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-inkSubtle truncate">
                          {msg.email}
                        </p>
                        <p className="mt-2 text-xs text-inkMuted line-clamp-2">
                          {msg.message}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Panel: Selected Message + Reply Box */}
            <div className="lg:col-span-7">
              {selectedMessage ? (
                <div className="rounded-2xl border border-ink/20 paper-surface p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="font-display text-2xl font-bold text-ink">
                          {selectedMessage.name}
                        </h2>
                        <span className="rounded border border-ink/20 px-2 py-0.5 font-mono text-[10px] uppercase text-inkMuted">
                          {selectedMessage.status}
                        </span>
                      </div>
                      <a
                        href={`mailto:${selectedMessage.email}`}
                        className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {selectedMessage.email}
                      </a>
                      <p className="mt-1 font-mono text-[11px] text-inkSubtle">
                        {new Date(selectedMessage.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(selectedMessage.id)}
                      aria-label="Delete message"
                      className="inline-flex items-center gap-1 font-mono text-xs text-inkSubtle hover:text-accent transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>

                  {/* Message Body */}
                  <div className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed text-ink">
                    {selectedMessage.message}
                  </div>

                  {/* Conversation Thread (Admin & User Email Replies) */}
                  {selectedMessage.replies.length > 0 && (
                    <div className="space-y-3 border-t border-ink/10 pt-5">
                      <p className="font-mono text-xs uppercase tracking-widest text-inkSubtle">
                        Conversation Thread ({selectedMessage.replies.length})
                      </p>
                      {selectedMessage.replies.map((reply, idx) => {
                        const isUserReply = reply.sender === "user";
                        return (
                          <div
                            key={idx}
                            className={`rounded-xl border p-4 space-y-1.5 ${
                              isUserReply
                                ? "border-accent/45 bg-paper"
                                : "border-ink/15 bg-paper/60"
                            }`}
                          >
                            <div className="flex items-center justify-between font-mono text-[11px] text-inkSubtle">
                              <span
                                className={`inline-flex items-center gap-1 ${
                                  isUserReply ? "text-accent font-semibold" : "text-inkMuted"
                                }`}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {isUserReply
                                  ? `Reply from ${selectedMessage.name} (${selectedMessage.email})`
                                  : `You emailed ${selectedMessage.email}`}
                              </span>
                              <span>
                                {new Date(reply.sentAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="whitespace-pre-wrap text-sm text-ink">
                              {reply.body}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Direct Email Reply Form */}
                  <form
                    onSubmit={handleSendReply}
                    className="space-y-3 border-t border-ink/10 pt-5"
                  >
                    <label
                      htmlFor="admin-reply-box"
                      className="block font-mono text-xs uppercase tracking-widest text-inkSubtle"
                    >
                      Reply from iiitu20104@gmail.com to {selectedMessage.email}
                    </label>
                    <textarea
                      id="admin-reply-box"
                      rows={4}
                      required
                      minLength={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Write your reply to ${selectedMessage.name}...`}
                      className="w-full resize-none rounded-lg border border-ink/25 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-inkSubtle focus:border-accent focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="submit"
                        disabled={sendingReply}
                        className="inline-flex items-center gap-2 rounded-lg border border-accent bg-accent px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-paper hover:opacity-90 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {sendingReply ? "Sending Email..." : "Send Reply"}
                      </button>

                      {replyStatus && (
                        <span
                          className={`font-mono text-xs ${
                            replyStatus.type === "error"
                              ? "text-accent"
                              : "text-inkMuted"
                          }`}
                        >
                          {replyStatus.text}
                        </span>
                      )}
                    </div>
                  </form>
                </div>
              ) : (
                <div className="rounded-2xl border border-ink/15 paper-surface p-10 text-center text-sm text-inkMuted">
                  Select a message to view details and reply.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen paper-depth-bg flex items-center justify-center font-mono text-sm text-inkMuted">
          Loading admin inbox...
        </div>
      }
    >
      <AdminInboxContent />
    </Suspense>
  );
}
