"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const WEEKLY_DATA = [65, 72, 58, 84, 91, 78, 95];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const METRICS = [
  { label: "Total Revenue",         value: "₹2,34,500", change: "+12%", trend: "up",   color: "#10b981" },
  { label: "Orders",                value: "847",        change: "+8%",  trend: "up",   color: "#06b6d4" },
  { label: "Avg Order Value",       value: "₹277",       change: "+4%",  trend: "up",   color: "#a78bfa" },
  { label: "Conversion Rate",       value: "3.8%",       change: "-0.2%",trend: "down", color: "#f59e0b" },
  { label: "Returning Customers",   value: "34%",        change: "+5%",  trend: "up",   color: "#7c3aed" },
  { label: "Cart Abandonment",      value: "62%",        change: "-3%",  trend: "down", color: "#ef4444" },
];

const TOP_PRODUCTS = [
  { name: "Premium Leather Wallet", sales: 203, revenue: "₹2,63,897", growth: "+22%" },
  { name: "Canvas Backpack",        sales: 148, revenue: "₹3,69,852", growth: "+15%" },
  { name: "Slim Card Holder",       sales: 312, revenue: "₹2,18,388", growth: "+34%" },
  { name: "Travel Duffel Bag",      sales: 67,  revenue: "₹2,67,933", growth: "+8%"  },
];

const AGENT_IMPACTS = [
  { agent: "SEO Agent",      impact: "+₹42,000/month", action: "Optimised 24 products", color: "#10b981" },
  { agent: "WhatsApp Agent", impact: "+₹18,500 rec.",  action: "47 cart recoveries",    color: "#25d366" },
  { agent: "Pricing Agent",  impact: "+3.2% margin",   action: "Dynamic pricing live",  color: "#f59e0b" },
  { agent: "Email Agent",    impact: "₹12,400 pipe",   action: "Win-back pending",      color: "#06b6d4" },
];

const AI_NARRATIONS = [
  {
    title: "Why revenue is up 12%",
    text: "Three factors drove this week's growth: (1) The Leather Wallet price increase to ₹1,499 improved margin without hurting volume — units down just 2%. (2) WhatsApp recovery brought back ₹12,400. (3) Sunday had a natural traffic spike — I boosted the homepage CTA at 10am which caught it.",
    icon: "📈", color: "#10b981",
  },
  {
    title: "Why conversion dropped 0.2%",
    text: "Mobile conversion fell from 2.1% to 1.9% — the main cause. The homepage hero image I served on mobile is too large (340KB), slowing LCP to 3.8s on 4G. I've queued a compressed version. Desktop conversion is actually up 0.6%. Net effect is the -0.2% you see.",
    icon: "📱", color: "#f59e0b",
  },
  {
    title: "Prediction: next 7 days",
    text: "Based on current trends and the 3 campaigns I'm running: revenue should reach ₹2,60,000–₹2,80,000. The Blog article will start indexing and should bring 200–400 new organic visitors. Cart abandonment will drop to ~58% once the WhatsApp sequence is fully active.",
    icon: "🔮", color: "#7c3aed",
  },
  {
    title: "Biggest opportunity right now",
    text: "Your Friday-to-Sunday window drives 52% of weekly revenue but you're spending 0% of ad budget on weekends. I recommend shifting ₹5,000/week of Google spend to Friday evenings and Saturdays. Estimated uplift: +₹18,000–₹24,000/month.",
    icon: "💡", color: "#06b6d4",
  },
];

export default function AnalyticsOverlay() {
  const maxVal = Math.max(...WEEKLY_DATA);
  const [activeNarration, setActiveNarration] = useState(0);
  const [tab, setTab] = useState<"metrics" | "ai-insights">("metrics");

  return (
    <div className="h-full overflow-y-auto p-5 space-y-5">
      {/* Tab switcher */}
      <div className="flex gap-1 glass rounded-xl p-1 flex-shrink-0">
        {(["metrics", "ai-insights"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{ background: tab === t ? "rgba(124,58,237,0.15)" : "transparent", color: tab === t ? "#a78bfa" : "rgba(255,255,255,0.35)", border: tab === t ? "1px solid rgba(124,58,237,0.3)" : "1px solid transparent" }}>
            {t === "metrics" ? "Metrics" : "✦ AI Insights"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-5">

          {tab === "metrics" && (
            <>
              {/* Metric grid */}
              <div>
                <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">This Week</h3>
                <div className="grid grid-cols-3 gap-3">
                  {METRICS.map((m, i) => (
                    <motion.div key={m.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      className="p-3.5 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div className="text-[10px] text-white/30 mb-1.5">{m.label}</div>
                      <div className="text-lg font-bold text-white/90">{m.value}</div>
                      <div className="text-xs mt-1 font-medium" style={{ color: m.trend === "up" ? "#10b981" : "#ef4444" }}>
                        {m.trend === "up" ? "↑" : "↓"} {m.change}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Chart */}
              <div className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white/70">Revenue Trend</h3>
                  <span className="text-xs text-white/30">Last 7 days</span>
                </div>
                <div className="flex items-end gap-2 h-24">
                  {WEEKLY_DATA.map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div className="w-full rounded-lg" initial={{ height: 0 }} animate={{ height: `${(val / maxVal) * 80}px` }}
                        transition={{ delay: i * 0.07, duration: 0.5, ease: "easeOut" }}
                        style={{ background: i === 6 ? "linear-gradient(to top, #7c3aed, #a78bfa)" : "rgba(124,58,237,0.25)", minHeight: 4 }} />
                      <span className="text-[9px] text-white/25">{DAYS[i]}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 p-2.5 rounded-xl text-[11px] text-white/55 leading-relaxed" style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.15)" }}>
                  <span className="text-purple-400 font-medium">AI: </span>
                  Sunday drives 35% more revenue than weekdays. I recommend increasing ad spend by 40% on Saturdays.
                </div>
              </div>

              {/* Top products */}
              <div>
                <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">Top Products</h3>
                <div className="space-y-2">
                  {TOP_PRODUCTS.map((p, i) => (
                    <motion.div key={p.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                      className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-white/30" style={{ background: "rgba(255,255,255,0.05)" }}>{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-white/75 truncate">{p.name}</p>
                        <p className="text-[10px] text-white/30">{p.sales} units · {p.revenue}</p>
                      </div>
                      <div className="text-xs font-semibold text-green-400">{p.growth}</div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Agent impact */}
              <div>
                <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">AI Agent Impact</h3>
                <div className="grid grid-cols-2 gap-3">
                  {AGENT_IMPACTS.map((a, i) => (
                    <motion.div key={a.agent} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}
                      className="p-3.5 rounded-2xl" style={{ background: `${a.color}08`, border: `1px solid ${a.color}20` }}>
                      <div className="text-[10px] mb-1 font-medium" style={{ color: a.color }}>{a.agent}</div>
                      <div className="text-sm font-bold text-white/85">{a.impact}</div>
                      <div className="text-[10px] text-white/30 mt-0.5">{a.action}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "ai-insights" && (
            <div className="space-y-4">
              <p className="text-xs text-white/40 leading-relaxed">AI explains your store's performance in plain English — not just what happened, but why, and what to do next.</p>

              {/* Narration selector */}
              <div className="grid grid-cols-2 gap-2">
                {AI_NARRATIONS.map((n, i) => (
                  <button key={i} onClick={() => setActiveNarration(i)}
                    className="text-left p-3 rounded-xl transition-all"
                    style={{ background: activeNarration === i ? `${n.color}12` : "rgba(255,255,255,0.03)", border: `1px solid ${activeNarration === i ? `${n.color}35` : "rgba(255,255,255,0.06)"}` }}>
                    <div className="flex items-center gap-2">
                      <span className="text-base">{n.icon}</span>
                      <span className="text-[11px] font-semibold" style={{ color: activeNarration === i ? n.color : "rgba(255,255,255,0.6)" }}>{n.title}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Active narration */}
              <AnimatePresence mode="wait">
                <motion.div key={activeNarration} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                  className="p-5 rounded-2xl" style={{ background: `${AI_NARRATIONS[activeNarration].color}08`, border: `1px solid ${AI_NARRATIONS[activeNarration].color}25` }}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{AI_NARRATIONS[activeNarration].icon}</span>
                    <h3 className="text-sm font-bold" style={{ color: AI_NARRATIONS[activeNarration].color }}>{AI_NARRATIONS[activeNarration].title}</h3>
                  </div>
                  <p className="text-sm text-white/65 leading-relaxed">{AI_NARRATIONS[activeNarration].text}</p>
                </motion.div>
              </AnimatePresence>

              {/* Quick stats the AI references */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Mobile LCP", value: "3.8s", note: "Target: <2.5s", bad: true },
                  { label: "Weekend revenue share", value: "52%", note: "vs 0% ad spend", bad: false },
                  { label: "Organic traffic (7d)", value: "+3 pos", note: "avg rank movement", bad: false },
                ].map(s => (
                  <div key={s.label} className="p-2.5 rounded-xl text-center" style={{ background: s.bad ? "rgba(239,68,68,0.07)" : "rgba(16,185,129,0.07)", border: `1px solid ${s.bad ? "rgba(239,68,68,0.15)" : "rgba(16,185,129,0.15)"}` }}>
                    <div className="text-sm font-bold" style={{ color: s.bad ? "#ef4444" : "#10b981" }}>{s.value}</div>
                    <div className="text-[9px] text-white/50 mt-0.5">{s.label}</div>
                    <div className="text-[9px] text-white/25 mt-0.5">{s.note}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </motion.div>
      </AnimatePresence>
    </div>
  );
}
