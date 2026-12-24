"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Bot,
  CheckCheck,
  Clock,
  MessageCircle,
  MoreVertical,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
  Tag,
  UserCircle,
} from "lucide-react";

type Conversation = {
  id: string;
  name: string;
  phone: string;
  lastMessage: string;
  time: string;
  unread: number;
  status: "open" | "assigned" | "bot" | "closed";
  assignedTo?: string;
  tags: string[];
};

type Message = {
  id: string;
  text: string;
  time: string;
  sender: "customer" | "agent" | "bot";
  status?: "sent" | "delivered" | "read";
};

const conversations: Conversation[] = [
  { id: "1", name: "Priya Sharma", phone: "+91 98765 43210", lastMessage: "Can you share the pricing for the premium plan?", time: "2 min", unread: 2, status: "open", tags: ["hot-lead", "pricing"] },
  { id: "2", name: "RetailKart Support", phone: "+91 87654 32109", lastMessage: "Order #4521 delivery confirmation needed", time: "15 min", unread: 0, status: "assigned", assignedTo: "Asha", tags: ["support"] },
  { id: "3", name: "Rahul Verma", phone: "+91 76543 21098", lastMessage: "Thanks! I'll proceed with the purchase.", time: "1 hr", unread: 0, status: "open", tags: ["converted"] },
  { id: "4", name: "Lead from Landing Page", phone: "+91 65432 10987", lastMessage: "I'm interested in your WhatsApp automation tool", time: "2 hr", unread: 1, status: "bot", tags: ["new-lead"] },
];

const activeMessages: Message[] = [
  { id: "m1", text: "Hi, I saw your ad on Facebook. Can you tell me more about your plans?", time: "10:30 AM", sender: "customer" },
  { id: "m2", text: "Hello! Welcome to GrowthikOS. We offer WhatsApp automation, email marketing, and CRM tools.", time: "10:31 AM", sender: "bot" },
  { id: "m3", text: "WhatsApp automation sounds great. What are the pricing options?", time: "10:33 AM", sender: "customer" },
  { id: "m4", text: "Our WhatsApp plans start at ₹1,999/mo for 5,000 messages. Want a live walkthrough?", time: "10:34 AM", sender: "agent", status: "read" },
];

export default function WhatsAppInbox() {
  const [selectedId, setSelectedId] = useState("1");
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");

  const filtered = useMemo(
    () =>
      conversations.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.phone.includes(searchQuery) ||
          c.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())),
      ),
    [searchQuery],
  );

  const selected = filtered.find((c) => c.id === selectedId) ?? filtered[0];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card" style={{ height: "calc(100vh - 140px)" }}>
      <div className="flex h-full">
        <aside className="flex w-80 shrink-0 flex-col border-e border-border bg-background">
          <div className="border-b border-border p-3">
            <div className="relative">
              <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-border bg-card py-2 ps-9 pe-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/50"
              />
            </div>
          </div>

          <div className="flex gap-1 overflow-x-auto border-b border-border px-3 py-2">
            {["All", "Open", "Assigned", "Bot"].map((filter) => (
              <button
                key={filter}
                className="rounded-full px-3 py-1 text-2xs font-bold uppercase text-foreground/55 transition hover:bg-accent hover:text-foreground"
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            {filtered.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedId(conv.id)}
                className={cn(
                  "flex w-full items-start gap-3 border-b border-border p-3 text-start transition",
                  selectedId === conv.id ? "bg-primary/10" : "hover:bg-accent/50",
                )}
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary-400">
                  {conv.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-foreground">{conv.name}</p>
                    <span className="shrink-0 text-2xs text-foreground/45">{conv.time}</span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-foreground/60">{conv.lastMessage}</p>
                  <div className="mt-1 flex items-center gap-2">
                    {conv.unread > 0 && (
                      <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-2xs font-bold text-white">
                        {conv.unread}
                      </span>
                    )}
                    {conv.status === "bot" && <Bot className="h-3 w-3 text-primary-400" />}
                    {conv.assignedTo && <span className="text-2xs text-foreground/45">@{conv.assignedTo}</span>}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {selected ? (
          <div className="flex min-w-0 flex-1 flex-col bg-background">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary-400">
                  {selected.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-foreground">{selected.name}</p>
                  <p className="text-xs text-foreground/55">{selected.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="grid h-9 w-9 place-items-center rounded-lg border border-border text-foreground/60 transition hover:bg-accent">
                  <Phone className="h-4 w-4" />
                </button>
                <button className="grid h-9 w-9 place-items-center rounded-lg border border-border text-foreground/60 transition hover:bg-accent">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
              <div className="mx-auto rounded-full border border-border bg-card px-3 py-1 text-2xs font-bold uppercase tracking-wider text-foreground/45">
                Conversation timeline
              </div>
              {activeMessages.map((message) => (
                <div
                  key={message.id}
                  className={cn("flex", message.sender === "customer" ? "justify-start" : "justify-end")}
                >
                  <div
                    className={cn(
                      "max-w-[70%] rounded-2xl px-4 py-3 text-sm shadow-sm",
                      message.sender === "customer"
                        ? "rounded-tl-sm border border-border bg-card text-foreground"
                        : "rounded-tr-sm bg-primary text-white",
                    )}
                  >
                    <p>{message.text}</p>
                    <div className={cn("mt-2 flex items-center gap-1 text-2xs", message.sender === "customer" ? "text-foreground/45" : "text-foreground/80")}>
                      <span>{message.time}</span>
                      {message.sender !== "customer" && <CheckCheck className="h-3 w-3" />}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <button className="grid h-10 w-10 place-items-center rounded-lg border border-border text-foreground/60 transition hover:bg-accent">
                  <Paperclip className="h-4 w-4" />
                </button>
                <button className="grid h-10 w-10 place-items-center rounded-lg border border-border text-foreground/60 transition hover:bg-accent">
                  <Smile className="h-4 w-4" />
                </button>
                <input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a reply..."
                  className="min-w-0 flex-1 rounded-lg border border-border bg-background px-4 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/50"
                />
                <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-600">
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid flex-1 place-items-center bg-background p-8 text-center">
            <div>
              <MessageCircle className="mx-auto h-10 w-10 text-primary-400" />
              <p className="mt-4 text-lg font-bold text-foreground">Select a conversation</p>
              <p className="mt-2 text-sm text-foreground/55">Choose a customer thread to view the message timeline.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
