"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const ABANDONED = [
  { id: "1", name: "Priya S.",    cart: "Leather Wallet + Card Holder", value: 1998, hours: 2.5,  step: 0, phone: "+91 98xxx xxxx" },
  { id: "2", name: "Rahul M.",   cart: "Canvas Backpack Pro",           value: 2499, hours: 5.2,  step: 1, phone: "+91 87xxx xxxx" },
  { id: "3", name: "Ananya K.",  cart: "Travel Duffel Bag",             value: 3999, hours: 8.1,  step: 2, phone: "+91 76xxx xxxx" },
  { id: "4", name: "Vikram J.",  cart: "Laptop Sleeve + Wallet",        value: 2198, hours: 14.0, step: 0, phone: "+91 95xxx xxxx" },
  { id: "5", name: "Meera P.",   cart: "Mini Crossbody + Card Holder",  value: 2498, hours: 22.4, step: 1, phone: "+91 84xxx xxxx" },
];

const SEQUENCE = [
  { delay: "2h",  msg: "Hey {name}! 👋 You left something behind. Your {item} is waiting! Tap to complete your order:", action: "Send reminder" },
  { delay: "24h", msg: "Hi {name}, your cart is still saved 🛒 Here's 5% off to help you decide: CODE5OFF — valid 24 hrs.", action: "Send discount" },
  { delay: "48h", msg: "Last chance {name}! Your {item} is almost out of stock. Use SAVE10 for 10% off — expires midnight.", action: "Urgency + 10% off" },
];

const STATS = [
  { label: "Carts Recovered", value: "47", sub: "this week", color: "#10b981" },
  { label: "Revenue Recovered", value: "₹1,24,000", sub: "this week", color: "#f59e0b" },
  { label: "Recovery Rate", value: "28%", sub: "vs 12% avg", color: "#06b6d4" },
  { label: "Pending Carts", value: "5", sub: "₹13,192 at risk", color: "#ef4444" },
];

export default function WhatsAppAgent() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [sending, setSending] = useState<string | null>(null);
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [launching, setLaunching] = useState(false);

  const send = (id: string, name: string) => {
    setSending(id);
    setTimeout(() => {
      setSending(null);
      setSent(prev => new Set([...prev, id]));
      addTimelineItem({ id: `wa-${Date.now()}`, action: `WhatsApp recovery sent to ${name}`, agent: "WhatsApp Agent", status: "completed", impact: "28% recovery rate", timestamp: new Date() });
    }, 1800);
  };

  const launchAll = () => {
    setLaunching(true);
    setTimeout(() => {
      setLaunching(false);
      ABANDONED.forEach(c => setSent(prev => new Set([...prev, c.id])));
      addMessage({ id: Date.now().toString(), role: "ai", content: "WhatsApp recovery sequence launched for all 5 abandoned carts (₹13,192). I'll send 3 messages over 48 hours with escalating offers. Expected recovery: ₹3,700–₹5,200.", timestamp: new Date(), agent: "WhatsApp Agent" });
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">WhatsApp AI Agent</h2>
          <p className="text-xs text-white/35 mt-0.5">Cart recovery · COD verification · Order updates</p>
        </div>
        <button onClick={launchAll} disabled={launching}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all"
          style={{ background: "linear-gradient(135deg, #25d366, #128c7e)" }}>
          <span className="text-sm">💬</span>
          {launching ? "Sending..." : "Launch All Recovery"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {STATS.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="p-3 rounded-xl text-center" style={{ background: `${s.color}08`, border: `1px solid ${s.color}20` }}>
            <div className="text-lg font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[10px] text-white/50 mt-0.5">{s.label}</div>
            <div className="text-[9px] text-white/25">{s.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Recovery sequence */}
      <div className="p-3 rounded-xl" style={{ background: "rgba(37,211,102,0.05)", border: "1px solid rgba(37,211,102,0.15)" }}>
        <div className="text-[10px] font-semibold text-green-400 uppercase tracking-wider mb-3">3-Message Recovery Sequence</div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {SEQUENCE.map((s, i) => (
            <div key={i} className="flex-shrink-0 w-52 p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: "#25d366" }}>{i + 1}</div>
                <span className="text-[10px] text-white/40">Sent after {s.delay}</span>
              </div>
              <p className="text-[11px] text-white/55 leading-relaxed">{s.msg}</p>
              <div className="mt-2 text-[10px] font-medium text-green-400">{s.action}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Abandoned carts */}
      <div className="flex-1 overflow-y-auto space-y-2">
        <div className="text-[10px] font-semibold text-white/30 uppercase tracking-wider">Abandoned Carts — {ABANDONED.length} pending</div>
        {ABANDONED.map((cart, i) => {
          const isSent = sent.has(cart.id);
          return (
            <motion.div key={cart.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
              className="flex items-center gap-3 p-4 rounded-xl"
              style={{ background: isSent ? "rgba(37,211,102,0.05)" : "rgba(255,255,255,0.03)", border: `1px solid ${isSent ? "rgba(37,211,102,0.2)" : "rgba(255,255,255,0.06)"}` }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #25d366, #128c7e)" }}>
                {cart.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white/80">{cart.name}</span>
                  <span className="text-[10px] text-white/30">{cart.phone}</span>
                </div>
                <p className="text-[11px] text-white/45 mt-0.5 truncate">{cart.cart}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-bold text-yellow-400">₹{cart.value.toLocaleString()}</span>
                  <span className="text-[10px] text-white/30">{cart.hours}h ago</span>
                  <div className="flex gap-1">
                    {SEQUENCE.map((_, j) => (
                      <div key={j} className="w-4 h-1 rounded-full" style={{ background: j < cart.step ? "#25d366" : "rgba(255,255,255,0.1)" }} />
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={() => send(cart.id, cart.name)} disabled={isSent || sending === cart.id}
                className="flex-shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-white transition-all"
                style={{ background: isSent ? "rgba(37,211,102,0.2)" : "linear-gradient(135deg, #25d366, #128c7e)", color: isSent ? "#25d366" : "white" }}>
                {isSent ? "✓ Sent" : sending === cart.id ? "Sending..." : "Send →"}
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
