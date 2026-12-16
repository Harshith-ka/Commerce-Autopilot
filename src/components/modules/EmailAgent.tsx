"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const CAMPAIGNS = [
  { id: "1", name: "Welcome Series",       type: "Automation", status: "active",  opens: "42%", clicks: "18%", sent: 1240, color: "#10b981" },
  { id: "2", name: "Win-Back Campaign",    type: "Campaign",   status: "draft",   opens: "—",   clicks: "—",   sent: 0,    color: "#7c3aed" },
  { id: "3", name: "Abandoned Cart Flow",  type: "Automation", status: "active",  opens: "38%", clicks: "14%", sent: 472,  color: "#f59e0b" },
  { id: "4", name: "Post-Purchase Upsell", type: "Automation", status: "active",  opens: "51%", clicks: "22%", sent: 890,  color: "#06b6d4" },
  { id: "5", name: "Monthly Newsletter",   type: "Campaign",   status: "queued",  opens: "—",   clicks: "—",   sent: 0,    color: "#a855f7" },
];

const TEMPLATES = [
  { name: "Flash Sale Announcement", emoji: "⚡", desc: "24h urgency + countdown" },
  { name: "New Collection Launch",   emoji: "✨", desc: "Product showcase + early access" },
  { name: "Review Request",          emoji: "⭐", desc: "Post-delivery review ask" },
  { name: "Birthday Discount",       emoji: "🎂", desc: "Personalised offer" },
];

export default function EmailAgent() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [launching, setLaunching] = useState<string | null>(null);

  const launch = (id: string, name: string) => {
    setLaunching(id);
    setTimeout(() => {
      setLaunching(null);
      addTimelineItem({ id: `em-${Date.now()}`, action: `Email campaign launched: ${name}`, agent: "Email Agent", status: "completed", impact: "12,400 recipients", timestamp: new Date() });
      addMessage({ id: Date.now().toString(), role: "ai", content: `"${name}" is live! Sending to 12,400 subscribers. Expected opens: ~4,700, clicks: ~1,100. I'll report results in 24 hours.`, timestamp: new Date(), agent: "Email Agent" });
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-white/90">Email AI Agent</h2>
        <div className="flex items-center gap-2 text-xs text-white/35">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#10b981" }} />
          12,400 subscribers
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Avg Open Rate", value: "42%", color: "#10b981" },
          { label: "Avg CTR", value: "18%", color: "#06b6d4" },
          { label: "Revenue/Email", value: "₹4.20", color: "#f59e0b" },
          { label: "Unsubscribe Rate", value: "0.4%", color: "#a855f7" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
            className="p-3 rounded-xl text-center" style={{ background: `${s.color}08`, border: `1px solid ${s.color}20` }}>
            <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[10px] text-white/35 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Campaigns */}
      <div className="flex-1 overflow-y-auto space-y-2">
        <div className="text-[10px] font-semibold text-white/30 uppercase tracking-wider mb-2">Campaigns & Automations</div>
        {CAMPAIGNS.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: c.status === "active" ? "#10b981" : c.status === "draft" ? "#6b7280" : "#f59e0b" }} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white/80">{c.name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: `${c.color}15`, color: c.color }}>{c.type}</span>
              </div>
              <div className="flex gap-3 mt-1 text-[10px] text-white/30">
                <span>Open {c.opens}</span>
                <span>CTR {c.clicks}</span>
                {c.sent > 0 && <span>{c.sent.toLocaleString()} sent</span>}
              </div>
            </div>
            {c.status !== "active" && (
              <button onClick={() => launch(c.id, c.name)} disabled={launching === c.id}
                className="flex-shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-white"
                style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)" }}>
                {launching === c.id ? "Sending..." : c.status === "draft" ? "Launch" : "Schedule"}
              </button>
            )}
          </motion.div>
        ))}
      </div>

      {/* Quick templates */}
      <div>
        <div className="text-[10px] font-semibold text-white/30 uppercase tracking-wider mb-2">Quick Templates</div>
        <div className="grid grid-cols-4 gap-2">
          {TEMPLATES.map(t => (
            <button key={t.name} onClick={() => addMessage({ id: Date.now().toString(), role: "ai", content: `"${t.name}" template generated. 12,400 recipients ready. Subject line: "${t.name} — exclusive for you 🎁". Want me to customise or launch now?`, timestamp: new Date(), agent: "Email Agent" })}
              className="p-3 rounded-xl text-center transition-all hover:scale-105 active:scale-95"
              style={{ background: "rgba(59,130,246,0.07)", border: "1px solid rgba(59,130,246,0.2)" }}>
              <div className="text-xl mb-1">{t.emoji}</div>
              <div className="text-[10px] font-medium text-white/60 leading-tight">{t.name}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
