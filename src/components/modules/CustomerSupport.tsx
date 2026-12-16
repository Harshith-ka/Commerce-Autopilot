"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface SupportMessage {
  id: string;
  from: "customer" | "ai" | "agent";
  text: string;
  time: Date;
  status?: "sent" | "delivered" | "seen";
}

interface Ticket {
  id: string;
  customer: string;
  avatar: string;
  subject: string;
  preview: string;
  status: "open" | "resolved" | "pending";
  channel: "whatsapp" | "email" | "chat";
  time: string;
  unread: number;
}

const TICKETS: Ticket[] = [
  { id: "t1", customer: "Priya S.", avatar: "P", subject: "Where is my order?", preview: "I placed order #8821 3 days ago…", status: "open", channel: "whatsapp", time: "2m ago", unread: 2 },
  { id: "t2", customer: "Rahul M.", avatar: "R", subject: "Wrong product delivered", preview: "I received a different variant…", status: "open", channel: "email", time: "15m ago", unread: 1 },
  { id: "t3", customer: "Sneha T.", avatar: "S", subject: "Return request", preview: "Product doesn't match description…", status: "pending", channel: "chat", time: "1h ago", unread: 0 },
  { id: "t4", customer: "Arjun K.", avatar: "A", subject: "Discount code not working", preview: "I tried SAVE20 but it shows error…", status: "resolved", channel: "chat", time: "2h ago", unread: 0 },
  { id: "t5", customer: "Divya R.", avatar: "D", subject: "Product question — sizing", preview: "Hi, does the jacket run true to…", status: "resolved", channel: "whatsapp", time: "4h ago", unread: 0 },
];

const AI_RESPONSES: Record<string, string> = {
  "order": "I've checked order #8821 — it was dispatched on Nov 12 via Delhivery. Current status: Out for Delivery (ETA today 4–7 PM). Here's the tracking link: [Track Order]. Would you like me to send this directly to the customer?",
  "return": "I've drafted a return response for Rahul: 'Hi Rahul, we're sorry for the inconvenience. I've initiated a return label — you'll receive it via email in 10 minutes. Your refund will be processed within 3–5 business days.' Shall I send this?",
  "discount": "Arjun's code SAVE20 expired on Nov 10. I've generated a new 20% discount code: SAVE20NOV. Would you like me to send it to him with an apology message?",
  "sizing": "I'll send Divya our size guide image along with: 'Hi Divya! Our jackets are true to size. For your reference: S fits 34–36\", M fits 38–40\". Would you like a personalised size recommendation?' Shall I send?",
  "default": "I've analysed this conversation and prepared a response. Would you like me to send it automatically, or would you like to review first?",
};

const SAMPLE_THREAD: SupportMessage[] = [
  { id: "m1", from: "customer", text: "Hi, I placed order #8821 3 days ago but haven't received it yet. Can you help?", time: new Date(Date.now() - 300000) },
  { id: "m2", from: "ai", text: "I've checked order #8821 — dispatched Nov 12 via Delhivery, Out for Delivery (ETA today 4–7 PM). Sending tracking link to customer now.", time: new Date(Date.now() - 240000) },
  { id: "m3", from: "customer", text: "Thank you! Also, can I change the delivery address?", time: new Date(Date.now() - 60000) },
];

const FAQ_SUGGESTIONS = [
  "Where is my order?",
  "How do I return a product?",
  "What is your refund policy?",
  "Do you offer COD?",
  "How long does delivery take?",
];

export default function CustomerSupport() {
  const [activeTicket, setActiveTicket] = useState<Ticket>(TICKETS[0]);
  const [thread, setThread] = useState<SupportMessage[]>(SAMPLE_THREAD);
  const [draftReply, setDraftReply] = useState("");
  const [aiDraft, setAiDraft] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | "open" | "pending" | "resolved">("all");
  const [tab, setTab] = useState<"inbox" | "analytics" | "faq">("inbox");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [thread]);

  const generateAIReply = async () => {
    setIsGenerating(true);
    setAiDraft("");
    try {
      const storeId = typeof window !== "undefined" ? localStorage.getItem("storeId") : null;
      const context = thread.map(m => `${m.from === "customer" ? "Customer" : "Agent"}: ${m.text}`).join("\n");
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId,
          messages: [{ role: "user", content: `You are a customer support agent. Generate a helpful reply to this support ticket.\nSubject: ${activeTicket.subject}\nConversation:\n${context}\n\nWrite only the reply text, no labels. Be empathetic and specific (2-4 sentences).` }],
        }),
      });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setAiDraft(reply);
      }
    } catch {
      // Fallback to canned response
      const keyword = activeTicket.subject.toLowerCase();
      const key = Object.keys(AI_RESPONSES).find(k => keyword.includes(k)) ?? "default";
      const response = AI_RESPONSES[key];
      let i = 0;
      const interval = setInterval(() => {
        setAiDraft(response.slice(0, i));
        i += 4;
        if (i > response.length) { setAiDraft(response); clearInterval(interval); }
      }, 18);
    } finally {
      setIsGenerating(false);
    }
  };

  const sendAIReply = () => {
    if (!aiDraft) return;
    setThread(prev => [...prev, { id: `m${Date.now()}`, from: "ai", text: aiDraft, time: new Date(), status: "sent" }]);
    setAiDraft("");
  };

  const sendManualReply = () => {
    if (!draftReply.trim()) return;
    setThread(prev => [...prev, { id: `m${Date.now()}`, from: "agent", text: draftReply, time: new Date(), status: "sent" }]);
    setDraftReply("");
  };

  const filtered = TICKETS.filter(t => filterStatus === "all" || t.status === filterStatus);

  const channelIcon = (ch: string) => ({ whatsapp: "💬", email: "📧", chat: "💻" }[ch] ?? "💬");
  const statusColor = (s: string) => ({ open: "#ef4444", pending: "#f59e0b", resolved: "#10b981" }[s] ?? "#6b7280");

  return (
    <div className="h-full flex overflow-hidden">
      {/* LEFT: Ticket list */}
      <div className="w-72 flex-shrink-0 flex flex-col border-r" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        {/* Tabs */}
        <div className="p-3 flex gap-1" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          {(["inbox", "analytics", "faq"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="flex-1 py-1.5 rounded-lg text-[11px] font-medium capitalize transition-all"
              style={{ background: tab === t ? "rgba(99,102,241,0.15)" : "transparent", color: tab === t ? "#818cf8" : "rgba(255,255,255,0.35)", border: tab === t ? "1px solid rgba(99,102,241,0.25)" : "1px solid transparent" }}>
              {t}
            </button>
          ))}
        </div>

        {tab === "inbox" && (
          <>
            {/* Filter */}
            <div className="px-3 py-2 flex gap-1">
              {(["all", "open", "pending", "resolved"] as const).map(s => (
                <button key={s} onClick={() => setFilterStatus(s)}
                  className="px-2 py-1 rounded-lg text-[10px] font-medium capitalize transition-all"
                  style={{ background: filterStatus === s ? "rgba(255,255,255,0.08)" : "transparent", color: filterStatus === s ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.3)" }}>
                  {s}
                </button>
              ))}
            </div>
            {/* Ticket list */}
            <div className="flex-1 overflow-y-auto">
              {filtered.map(ticket => (
                <button key={ticket.id} onClick={() => { setActiveTicket(ticket); setThread(SAMPLE_THREAD); setAiDraft(""); }}
                  className="w-full px-3 py-3 text-left transition-all"
                  style={{ background: activeTicket.id === ticket.id ? "rgba(255,255,255,0.05)" : "transparent", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-xs font-bold"
                      style={{ background: "rgba(99,102,241,0.15)", color: "#818cf8" }}>{ticket.avatar}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white/80 truncate">{ticket.customer}</span>
                        <span className="text-[9px] text-white/25 flex-shrink-0 ml-1">{ticket.time}</span>
                      </div>
                      <div className="text-[11px] text-white/55 truncate mt-0.5">{ticket.subject}</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[9px]">{channelIcon(ticket.channel)}</span>
                        <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full"
                          style={{ background: `${statusColor(ticket.status)}15`, color: statusColor(ticket.status) }}>
                          {ticket.status}
                        </span>
                        {ticket.unread > 0 && (
                          <span className="ml-auto text-[9px] font-bold w-4 h-4 rounded-full bg-indigo-500 text-white flex items-center justify-center">{ticket.unread}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {tab === "analytics" && (
          <div className="p-4 space-y-3 overflow-y-auto">
            {[
              { label: "Open Tickets", value: "3", color: "#ef4444" },
              { label: "Resolved Today", value: "12", color: "#10b981" },
              { label: "Avg Response Time", value: "1m 42s", color: "#6366f1" },
              { label: "CSAT Score", value: "94%", color: "#f59e0b" },
              { label: "AI Auto-Resolved", value: "68%", color: "#06b6d4" },
            ].map(stat => (
              <div key={stat.label} className="flex items-center justify-between p-3 rounded-xl"
                style={{ background: `${stat.color}08`, border: `1px solid ${stat.color}18` }}>
                <span className="text-xs text-white/55">{stat.label}</span>
                <span className="text-sm font-bold" style={{ color: stat.color }}>{stat.value}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "faq" && (
          <div className="p-3 space-y-2 overflow-y-auto">
            <p className="text-[10px] text-white/30 px-1 uppercase tracking-wider font-medium">Common Questions</p>
            {FAQ_SUGGESTIONS.map(q => (
              <button key={q} onClick={() => setDraftReply(q)}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs text-white/60 hover:text-white/80 transition-all"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Conversation + AI */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3 flex items-center justify-between flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm"
              style={{ background: "rgba(99,102,241,0.15)", color: "#818cf8" }}>{activeTicket.avatar}</div>
            <div>
              <p className="text-sm font-semibold text-white/90">{activeTicket.customer}</p>
              <p className="text-[11px] text-white/35">{activeTicket.subject} · {channelIcon(activeTicket.channel)} {activeTicket.channel}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-medium px-2.5 py-1 rounded-full" style={{ background: `${statusColor(activeTicket.status)}12`, color: statusColor(activeTicket.status), border: `1px solid ${statusColor(activeTicket.status)}25` }}>
              {activeTicket.status}
            </span>
            <button className="px-3 py-1.5 rounded-xl text-[11px] font-medium text-emerald-400 transition-all" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
              Mark Resolved
            </button>
          </div>
        </div>

        {/* Thread */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          <AnimatePresence initial={false}>
            {thread.map(msg => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.from === "customer" ? "justify-start" : "justify-end"} gap-2`}>
                {msg.from === "customer" && (
                  <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold mt-1"
                    style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)" }}>{activeTicket.avatar}</div>
                )}
                <div className="max-w-[75%]">
                  <div className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
                    style={{
                      background: msg.from === "customer" ? "rgba(255,255,255,0.06)" : msg.from === "ai" ? "rgba(99,102,241,0.12)" : "linear-gradient(135deg,#6366f1,#4f46e5)",
                      color: msg.from === "customer" ? "rgba(255,255,255,0.75)" : msg.from === "ai" ? "#c7d2fe" : "white",
                      border: msg.from === "ai" ? "1px solid rgba(99,102,241,0.2)" : "none",
                      borderRadius: msg.from === "customer" ? "4px 18px 18px 18px" : "18px 4px 18px 18px",
                    }}>
                    {msg.from === "ai" && <div className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider mb-1">AI Agent</div>}
                    {msg.text}
                  </div>
                  <div className="text-[10px] text-white/20 mt-1 px-1">{msg.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>

        {/* AI Draft */}
        <AnimatePresence>
          {(aiDraft || isGenerating) && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mx-5 mb-3 p-4 rounded-2xl" style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.2)" }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">AI Draft Response</span>
                <div className="flex gap-2">
                  <button onClick={() => setAiDraft("")} className="text-[10px] text-white/30 hover:text-white/60 transition-colors">Discard</button>
                  <button onClick={sendAIReply} className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">Send →</button>
                </div>
              </div>
              <p className="text-sm text-white/70 leading-relaxed">
                {aiDraft}
                {isGenerating && <span className="inline-block w-1 h-3.5 ml-0.5 bg-indigo-400 animate-pulse" />}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input bar */}
        <div className="p-4 pt-0 flex gap-2">
          <button onClick={generateAIReply} disabled={isGenerating}
            className="flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-semibold text-indigo-300 transition-all hover:scale-[1.02] disabled:opacity-50"
            style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
            {isGenerating ? "Generating…" : "✦ AI Reply"}
          </button>
          <div className="flex-1 flex gap-2 items-center px-3 py-2 rounded-xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <input value={draftReply} onChange={e => setDraftReply(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendManualReply(); } }}
              placeholder="Type a reply or click AI Reply…"
              className="flex-1 bg-transparent text-sm text-white/70 placeholder-white/20 outline-none" />
            <button onClick={sendManualReply} disabled={!draftReply.trim()}
              className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-30 transition-all hover:scale-105"
              style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
