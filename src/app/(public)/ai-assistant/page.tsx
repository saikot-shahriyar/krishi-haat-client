"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, askHarvestAssistant } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Role = "user" | "operator" | "admin";
type ChatRole = "assistant" | "user";

type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
};

const SUGGESTED_QUESTIONS = [
  "Which crops are currently available?",
  "Which batches have the nearest harvest dates?",
  "Help me choose suitable available crops.",
  "What should I consider before ordering a batch?",
] as const;

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I’m KrishiHaat’s Harvest Assistant. I can help you find available harvest batches, compare options, and share practical crop and storage tips based on current platform listings.",
};

function toRole(value: unknown): Role | null {
  return value === "admin" || value === "operator" || value === "user" ? value : null;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function AiAssistantPage() {
  const { data: session, isPending } = authClient.useSession();
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const role = toRole((session?.user as { role?: unknown } | undefined)?.role);
  const isBuyer = role === "user";
  const canChat = Boolean(session?.user) && isBuyer;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  async function sendMessage(rawMessage: string) {
    const message = rawMessage.trim().replace(/\s+/g, " ");
    if (!message || isSending) return;

    if (!session?.user) {
      setAccessError("Please sign in as a buyer to use the Harvest Assistant.");
      return;
    }
    if (!isBuyer) {
      setAccessError("The Harvest Assistant is available to buyer accounts only.");
      return;
    }

    setAccessError(null);
    setShowResetConfirm(false);
    setIsSending(true);
    setInput("");

    const userMessage: ChatMessage = { id: makeId("user"), role: "user", text: message };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const tokenResult = await authClient.$fetch<{ token?: string }>("/token");
      const token = tokenResult.data?.token;
      if (tokenResult.error || typeof token !== "string" || !token.trim()) {
        throw new ApiError("Your session could not be verified. Please sign in again.", 401);
      }

      const reply = await askHarvestAssistant(message, token);
      setMessages((prev) => [...prev, { id: makeId("assistant"), role: "assistant", text: reply }]);
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      const status = apiError?.status;
      let friendly = apiError?.message || "The assistant could not respond right now. Please try again.";

      if (status === 401) {
        friendly = "Your session has expired. Please sign in again to continue.";
        setAccessError("Please sign in as a buyer to use the Harvest Assistant.");
      } else if (status === 403) {
        friendly = "This feature is available to buyer accounts only.";
        setAccessError("The Harvest Assistant is available to buyer accounts only.");
      } else if (status === 429) {
        friendly = apiError?.message || "Too many requests. Please wait a moment and try again.";
      } else if (status === 0) {
        friendly = "Unable to connect to the server. Please check your connection and try again.";
      }

      setMessages((prev) => [
        ...prev,
        { id: makeId("assistant-error"), role: "assistant", text: friendly },
      ]);
      showToast(friendly, "error");
    } finally {
      setIsSending(false);
      textareaRef.current?.focus();
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  function handleReset() {
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setAccessError(null);
    setShowResetConfirm(false);
    showToast("Conversation cleared.", "success");
    textareaRef.current?.focus();
  }

  const signInHref = `/login?next=${encodeURIComponent("/ai-assistant")}`;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">AI-Powered Help</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Harvest Assistant</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
              Get practical help choosing available harvest batches, understanding crop timing, and planning your pre-order.
              Recommendations are based on current KrishiHaat listings.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="info">Buyer feature</Badge>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div className="border-b border-border bg-surface-muted/60 px-4 py-3 sm:px-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Conversation</p>
                    <p className="text-xs text-muted">Ask about available crops, harvest dates, and batch choices.</p>
                  </div>
                  {!showResetConfirm ? (
                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(true)}
                      className="rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-surface-muted hover:text-foreground"
                      disabled={isSending || (messages.length === 1 && !input.trim())}
                    >
                      Clear chat
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted">Clear conversation?</span>
                      <button type="button" onClick={handleReset} className="rounded-md px-2 py-1 text-xs font-semibold text-danger hover:bg-danger-soft">Clear</button>
                      <button type="button" onClick={() => setShowResetConfirm(false)} className="rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-surface-muted">Cancel</button>
                    </div>
                  )}
                </div>
              </div>

              <div className="h-[52dvh] min-h-[360px] overflow-y-auto bg-surface px-4 py-4 sm:px-5" aria-live="polite" aria-label="Chat messages">
                <div className="space-y-4">
                  {messages.map((message) => {
                    const isUser = message.role === "user";
                    return (
                      <div key={message.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[85%] ${isUser ? "bg-primary text-primary-foreground" : "border border-border bg-surface-muted text-foreground"}`}>
                          <p className={`mb-1 text-[11px] font-semibold uppercase tracking-wide ${isUser ? "text-primary-foreground/80" : "text-muted"}`}>
                            {isUser ? "You" : "Harvest Assistant"}
                          </p>
                          <p className="whitespace-pre-wrap break-words">{message.text}</p>
                        </div>
                      </div>
                    );
                  })}

                  {isSending ? (
                    <div className="flex justify-start">
                      <div className="max-w-[85%] rounded-2xl border border-border bg-surface-muted px-4 py-3 text-sm text-muted">
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Harvest Assistant</p>
                        <p aria-label="Assistant is typing">Thinking...</p>
                      </div>
                    </div>
                  ) : null}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <div className="border-t border-border bg-surface p-4 sm:p-5">
                {!isPending && !session?.user ? (
                  <div className="rounded-xl border border-border bg-surface-muted p-4">
                    <p className="text-sm font-medium text-foreground">Sign in to chat with the Harvest Assistant.</p>
                    <p className="mt-1 text-sm text-muted">This feature is available to buyer accounts so recommendations stay tied to your account.</p>
                    <Link href={signInHref} className="mt-3 inline-flex min-h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                      Sign in as buyer
                    </Link>
                  </div>
                ) : null}

                {!isPending && session?.user && !isBuyer ? (
                  <div className="rounded-xl border border-warning/30 bg-warning-soft/40 p-4">
                    <p className="text-sm font-medium text-foreground">Buyer access required</p>
                    <p className="mt-1 text-sm text-muted">The Harvest Assistant is available to buyer accounts only. You are signed in as {role ?? "a different role"}.</p>
                  </div>
                ) : null}

                {accessError && canChat ? (
                  <p className="mb-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">{accessError}</p>
                ) : null}

                <form onSubmit={handleSubmit} className="space-y-3">
                  <label htmlFor="assistant-message" className="text-sm font-medium text-foreground">
                    Your message
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="assistant-message"
                    name="message"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleInputKeyDown}
                    placeholder="Ask about available crops, harvest dates, or which batch to choose..."
                    rows={3}
                    maxLength={500}
                    disabled={!canChat || isSending || isPending}
                    className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted">Press Enter to send, Shift+Enter for a new line.</p>
                    <Button type="submit" disabled={!canChat || isSending || isPending || !input.trim()}>
                      {isSending ? "Sending..." : "Send"}
                    </Button>
                  </div>
                </form>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardContent className="p-5">
                <h2 className="text-sm font-semibold text-foreground">Suggested questions</h2>
                <p className="mt-1 text-xs leading-5 text-muted">Try one of these to get started.</p>
                <div className="mt-4 flex flex-col gap-2">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => { void sendMessage(question); }}
                      disabled={!canChat || isSending || isPending}
                      className="rounded-lg border border-border bg-surface px-3 py-2 text-left text-sm text-foreground hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <h2 className="text-sm font-semibold text-foreground">What it can help with</h2>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                  <li>Find currently available crops and batches.</li>
                  <li>Compare harvest dates, prices, and minimum orders.</li>
                  <li>Get simple storage and ordering tips.</li>
                </ul>
                <p className="mt-4 text-xs leading-5 text-muted">
                  The assistant uses KrishiHaat listing data and may be unavailable during AI rate limits.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
