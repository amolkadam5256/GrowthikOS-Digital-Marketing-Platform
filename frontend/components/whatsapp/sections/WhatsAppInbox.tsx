"use client";

import { useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Bot, MessageCircle, Megaphone, Search, Send } from "lucide-react";
import { ErrorNote } from "@/components/shared/ErrorNote";
import { NativeSelect } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { isFilled, TemplateValues, type Filled } from "@/components/whatsapp/TemplateValues";
import { useApi } from "@/hooks/useApi";
import { cn } from "@/lib/utils";
import { messageKind, messageStatus, problemText } from "@/lib/whatsapp";
import { crmService } from "@/services/crmService";
import { whatsappService, type Chat, type ChatMessage } from "@/services/whatsappService";

const filters = [
  { value: "", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "CLOSED", label: "Closed" },
];

/** The open chat is in the address, so Back on a phone returns to the list. */
const show = (id: number | null) => window.history.pushState(null, "", id ? `?chat=${id}` : window.location.pathname);

const clock = (value: string) => {
  const day = new Date(value);
  return day.toDateString() === new Date().toDateString()
    ? day.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : day.toLocaleDateString([], { day: "numeric", month: "short" });
};

export default function WhatsAppInbox() {
  const chatId = Number(useSearchParams().get("chat")) || null;
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState("");
  const search = useDeferredValue(query.trim());
  const load = useCallback(() => whatsappService.listChats(search, only), [search, only]);
  const { data: chats, error, loading, reload } = useApi(load, 8000);
  const { data: connection } = useApi(whatsappService.account);

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Inbox</h1>
      {connection && connection.account?.status !== "CONNECTED" && (
        <p role="note" className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-muted-foreground">
          <span>No working WhatsApp number is connected, so nothing can be sent or received.</span>{" "}
          <Link href="/tools/whatsapp/settings" className="font-medium text-primary-400 underline">Open settings</Link>
        </p>
      )}
      <div className="flex h-[calc(100dvh-11rem)] min-h-96 overflow-hidden rounded-xl border border-border bg-card">
        <aside className={cn("w-full shrink-0 flex-col border-e border-border bg-background md:flex md:w-80", chatId ? "hidden" : "flex")}>
          <div className="space-y-3 border-b border-border p-3">
            <div className="relative">
              <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input type="search" aria-label="Search chats" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} className="ps-9" />
            </div>
            <div className="flex gap-1">
              {filters.map((filter) => (
                <button
                  key={filter.value} type="button" aria-pressed={only === filter.value} onClick={() => setOnly(filter.value)}
                  className={cn("rounded-full px-3 py-1 text-xs font-medium transition", only === filter.value ? "bg-primary text-white" : "text-muted-foreground hover:bg-accent")}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {error && <div className="p-3"><ErrorNote>{error}</ErrorNote></div>}
            {chats?.map((chat) => <Row key={chat.id} chat={chat} active={chat.id === chatId} />)}
            {!error && !chats?.length && (
              <p className="p-6 text-center text-sm text-muted-foreground">
                {loading ? "Loading..." : search || only ? "Nothing matches your search" : "No chats yet. When somebody writes to your number, the chat appears here."}
              </p>
            )}
          </div>
        </aside>
        {chatId ? <Thread key={chatId} id={chatId} onChange={reload} /> : (
          <div className="hidden flex-1 place-items-center p-8 text-center md:grid">
            <div>
              <MessageCircle className="mx-auto h-10 w-10 text-primary-400" aria-hidden="true" />
              <p className="mt-4 font-bold text-foreground">Choose a chat</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ chat, active }: { chat: Chat; active: boolean }) {
  return (
    <button
      type="button" onClick={() => show(chat.id)} aria-current={active || undefined}
      className={cn("flex w-full items-start gap-3 border-b border-border p-3 text-start transition", active ? "bg-primary/10" : "hover:bg-accent/50")}
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span translate="no" className={cn("truncate text-sm text-foreground", chat.unread_count ? "font-bold" : "font-medium")}>{chat.name || chat.phone || "WhatsApp"}</span>
          {chat.last_message_at && <span translate="no" className="shrink-0 text-xs text-muted-foreground">{clock(chat.last_message_at)}</span>}
        </span>
        <span className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {chat.last?.body
            ? <span translate="no" className="truncate">{chat.last.body}</span>
            : <span className="truncate">{chat.last ? messageKind[chat.last.type] : ""}</span>}
          {chat.unread_count > 0 && (
            <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-xs font-bold text-white">
              <span aria-hidden="true">{chat.unread_count}</span><span className="sr-only">{`${chat.unread_count} new`}</span>
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

function Thread({ id, onChange }: { id: number; onChange: () => void }) {
  const load = useCallback(async () => {
    const [chat, messages] = await Promise.all([whatsappService.getChat(id), whatsappService.listMessages(id)]);
    return { chat, messages };
  }, [id]);
  const { data, error, reload } = useApi(load, 4000);
  const end = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const newest = data?.messages.at(-1)?.id;
  const unread = data?.chat.unread_count;

  useEffect(() => {
    const box = end.current?.parentElement;
    if (newest && box) box.scrollTop = box.scrollHeight;
  }, [newest]);

  useEffect(() => {
    if (unread) void whatsappService.changeChat(id, { unread_count: 0 }).then(onChange, () => undefined);
  }, [id, unread, onChange]);

  const refresh = () => { reload(); onChange(); };
  const change = (status: string) =>
    whatsappService.changeChat(id, { status }).then(refresh, (err: unknown) => setFailed(err instanceof Error ? err.message : "That did not work. Please try again."));

  if (!data) return <div className="flex-1 p-5">{error ? <ErrorNote>{error}</ErrorNote> : <div className="h-40 animate-pulse rounded-xl bg-muted" />}</div>;
  const { chat, messages } = data;

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-background">
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <button type="button" onClick={() => show(null)} aria-label="Back" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border text-foreground transition hover:bg-accent md:hidden">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 translate="no" className="truncate font-bold text-foreground">{chat.name || chat.phone || "WhatsApp"}</h2>
          <p translate="no" className="truncate text-xs text-muted-foreground">{chat.name ? chat.phone : ""}</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => void change(chat.status === "CLOSED" ? "OPEN" : "CLOSED")}>
          {chat.status === "CLOSED" ? "Open again" : "Close chat"}
        </Button>
      </header>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
        {messages.map((message) => <Bubble key={message.id} message={message} />)}
        {!messages.length && <p className="m-auto text-sm text-muted-foreground">No messages yet.</p>}
        <div ref={end} />
      </div>
      <div className="max-h-[60%] space-y-3 overflow-y-auto border-t border-border bg-card p-3">
        <ErrorNote>{failed ?? error}</ErrorNote>
        {/* The server decides again; this only picks the right box. */}
        <Composer chat={chat} onSent={() => { setFailed(null); refresh(); }} onError={setFailed} />
      </div>
    </section>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const theirs = message.sender === "customer";
  const bad = message.status === "FAILED";
  return (
    <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm md:max-w-[70%]", theirs ? "self-start border border-border bg-card text-foreground" : bad ? "self-end border border-destructive/50 bg-card text-foreground" : "self-end bg-primary text-white")}>
      {messageKind[message.type] && <p className="italic">{messageKind[message.type]}</p>}
      {message.body && <p translate="no" className="whitespace-pre-wrap break-words">{message.body}</p>}
      <p className={cn("mt-1 flex flex-wrap items-center gap-x-2 text-xs", theirs || bad ? "text-muted-foreground" : "text-white")}>
        <span translate="no">{clock(message.at)}</span>
        {message.sender === "bot" && <span className="inline-flex items-center gap-1"><Bot className="h-3 w-3" aria-hidden="true" /><span>Automatic</span></span>}
        {message.sender === "broadcast" && <span className="inline-flex items-center gap-1"><Megaphone className="h-3 w-3" aria-hidden="true" /><span>Broadcast</span></span>}
        {!theirs && <span>{messageStatus[message.status] ?? message.status}</span>}
      </p>
      {bad && <p className="mt-1 text-xs text-destructive-text">{problemText(message.problem)}</p>}
    </div>
  );
}

function Composer({ chat, onSent, onError }: { chat: Chat; onSent: () => void; onError: (message: string | null) => void }) {
  const { data: replies } = useApi(crmService.listQuickReplies);
  const [now, setNow] = useState(() => Date.now());
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  // One key for each message, so pressing Send again after a lost connection cannot send it twice.
  const key = useRef<string | null>(null);
  const until = chat.open_until ? new Date(chat.open_until) : null;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const send = async (data: { body?: string; template_id?: number; values?: string[]; no_name?: string | null }) => {
    if (sending) return;
    setSending(true);
    onError(null);
    try {
      key.current ??= crypto.randomUUID();
      await whatsappService.sendMessage(chat.id, { key: key.current, ...data });
      key.current = null;
      setText("");
      onSent();
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "That did not work. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (!until || until.getTime() <= now) return <TemplateComposer chat={chat} sending={sending} onChange={() => { key.current = null; }} send={send} />;

  const write = (value: string) => { key.current = null; setText(value); };
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send({ body: text.trim() }); }}>
      <div className="flex items-end gap-2">
        <Textarea
          aria-label="Your answer" placeholder="Write an answer..." rows={2} maxLength={4096} className="min-h-0 flex-1 resize-none" value={text} onChange={(e) => write(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
        />
        <Button type="submit" disabled={sending || !text.trim()} aria-label="Send"><Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" /></Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>{`You can write freely until ${until.toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`}</p>
        {!!replies?.length && (
          <NativeSelect aria-label="Quick reply" className="h-9 w-auto max-w-full" value="" onChange={(e) => write(replies.find((r) => String(r.id) === e.target.value)?.message ?? text)}>
            <option value="">Quick reply</option>
            {replies.map((r) => <option key={r.id} value={r.id} translate="no">{r.shortcut}</option>)}
          </NativeSelect>
        )}
      </div>
    </form>
  );
}

function TemplateComposer({ chat, sending, send, onChange }: {
  chat: Chat; sending: boolean; onChange: () => void;
  send: (data: { template_id: number; values: string[]; no_name: string | null }) => Promise<void>;
}) {
  const { data } = useApi(whatsappService.listTemplates);
  const [chosen, setChosen] = useState("");
  const [filled, setFilled] = useState<Filled>({ values: [], noName: "" });
  const templates = data?.filter((t) => !t.problem) ?? [];
  const template = templates.find((t) => String(t.id) === chosen);

  if (!chat.opt_in) return <p className="text-sm text-muted-foreground">You can answer when this person writes again. They have not agreed to get messages first from you.</p>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">This person has not written in the last 24 hours, so WhatsApp only allows an approved template.</p>
      <NativeSelect aria-label="Template" value={chosen} onChange={(e) => { onChange(); setChosen(e.target.value); setFilled({ values: [], noName: "" }); }}>
        <option value="">{data && !templates.length ? "No approved templates yet" : "Choose a template"}</option>
        {templates.map((t) => <option key={t.id} value={t.id} translate="no">{`${t.name} (${t.language})`}</option>)}
      </NativeSelect>
      {template && (
        <>
          <TemplateValues body={template.body} variables={template.variables} filled={filled} person={chat.name} onChange={(next) => { onChange(); setFilled(next); }} />
          <Button
            size="sm" disabled={sending || !isFilled(template.variables, filled, chat.name)}
            onClick={() => void send({ template_id: template.id, values: template.variables.length ? filled.values : [], no_name: filled.noName || null }).then(() => setChosen(""))}
          >
            Send template
          </Button>
        </>
      )}
    </div>
  );
}
