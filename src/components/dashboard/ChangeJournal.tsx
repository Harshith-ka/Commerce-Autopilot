"use client";
import { useState } from "react";
import { motion } from "framer-motion";

const JOURNAL: {
  id: string; date: string; agent: string; action: string; reason: string;
  result: string; resultType: "positive" | "negative" | "neutral" | "pending"; color: string;
}[] = [
  { id: "j1", date: "Today, 09:14", agent: "Pricing Agent", action: "Raised Leather Wallet price to ₹1,499", reason: "Competitor avg ₹1,589. Elasticity model showed <4% unit drop.", result: "+₹16,200/month margin (87% of estimate)", resultType: "positive", color: "#f59e0b" },
  { id: "j2", date: "Today, 08:30", agent: "WhatsApp Agent", action: "Sent recovery to 47 abandoned carts", reason: "28% historical recovery rate vs 62% abandonment.", result: "₹12,400 recovered (26% rate)", resultType: "positive", color: "#25d366" },
  { id: "j3", date: "Yesterday, 22:00", agent: "SEO Agent", action: "Optimised 24 product pages for SEO", reason: "Average SEO score 58/100. 44K combined keyword opportunity.", result: "Measuring — 12 days in. +3 ranking positions avg.", resultType: "pending", color: "#10b981" },
  { id: "j4", date: "Yesterday, 18:45", agent: "Pricing Agent", action: "Reduced Canvas Backpack to ₹2,299", reason: "Sales velocity dropped 34% over 14 days. Competitor at ₹2,199.", result: "+18% units sold (week-on-week)", resultType: "positive", color: "#f59e0b" },
  { id: "j5", date: "2 days ago", agent: "Email Agent", action: "Launched win-back campaign — 105 customers", reason: "Customers inactive 90+ days. Lifetime value of segment: ₹4,200 avg.", result: "23 purchases (22% recovery), ₹8,900 revenue", resultType: "positive", color: "#3b82f6" },
  { id: "j6", date: "3 days ago", agent: "Blog Agent", action: "Published 'Best Leather Wallets 2024'", reason: "Target keyword 22K/mo. Zero competition at position 1–3.", result: "Pending — indexed, not yet ranked", resultType: "pending", color: "#f97316" },
  { id: "j7", date: "4 days ago", agent: "Design Agent", action: "Homepage hero section A/B test", reason: "Control: product photo. Variant: lifestyle image. 500 visitor split.", result: "Lifestyle +7.2% CVR. Rolled to 100% traffic.", resultType: "positive", color: "#a855f7" },
  { id: "j8", date: "5 days ago", agent: "Catalog Agent", action: "Synced 234 products to Flipkart", reason: "Expansion to new marketplace. Flipkart has 350M users.", result: "14 orders in first 5 days. Learning phase.", resultType: "neutral", color: "#ec4899" },
];

const RESULT_COLORS = { positive: "#10b981", negative: "#ef4444", neutral: "#6b7280", pending: "#f59e0b" };
const RESULT_ICONS  = { positive: "↑", negative: "↓", neutral: "→", pending: "⏳" };

export default function ChangeJournal() {
  const [filter, setFilter] = useState<"all" | "positive" | "pending" | "negative">("all");

  const filtered = filter === "all" ? JOURNAL : JOURNAL.filter(j => j.resultType === filter);

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">AI Change Journal</h2>
          <p className="text-xs text-white/35 mt-0.5">Complete audit log — every AI action, reason, and measured result</p>
        </div>
        <button className="px-3 py-1.5 rounded-xl text-xs text-white/40 hover:text-white/70 transition-colors"
          style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
          Export CSV
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-1 glass rounded-xl p-1 flex-shrink-0">
        {(["all", "positive", "pending", "negative"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
            style={{
              background: filter === f ? `${RESULT_COLORS[f === "all" ? "neutral" : f]}20` : "transparent",
              color: filter === f ? (f === "all" ? "rgba(255,255,255,0.7)" : RESULT_COLORS[f]) : "rgba(255,255,255,0.3)",
              border: filter === f ? `1px solid ${RESULT_COLORS[f === "all" ? "neutral" : f]}40` : "1px solid transparent",
            }}>
            {f}
          </button>
        ))}
      </div>

      {/* Journal entries */}
      <div className="flex-1 overflow-y-auto relative">
        {/* Timeline line */}
        <div className="absolute left-[19px] top-0 bottom-0 w-px" style={{ background: "rgba(255,255,255,0.06)" }} />

        <div className="space-y-3 pl-10">
          {filtered.map((entry, i) => (
            <motion.div key={entry.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="relative">
              {/* Timeline dot */}
              <div className="absolute -left-[30px] top-3.5 w-4 h-4 rounded-full flex items-center justify-center border"
                style={{ background: `${entry.color}20`, borderColor: `${entry.color}50` }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: entry.color }} />
              </div>

              <div className="p-4 rounded-2xl space-y-3" style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-xs font-semibold text-white/80">{entry.action}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: `${entry.color}15`, color: entry.color }}>{entry.agent}</span>
                    </div>
                    <div className="text-[10px] text-white/25">{entry.date}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div className="text-[9px] text-white/25 uppercase tracking-wider mb-1">Why</div>
                    <p className="text-[11px] text-white/55 leading-relaxed">{entry.reason}</p>
                  </div>
                  <div className="p-2.5 rounded-xl" style={{ background: `${RESULT_COLORS[entry.resultType]}08`, border: `1px solid ${RESULT_COLORS[entry.resultType]}20` }}>
                    <div className="flex items-center gap-1 mb-1">
                      <span className="text-[9px] uppercase tracking-wider" style={{ color: RESULT_COLORS[entry.resultType] }}>Result</span>
                      <span className="text-[10px]" style={{ color: RESULT_COLORS[entry.resultType] }}>{RESULT_ICONS[entry.resultType]}</span>
                    </div>
                    <p className="text-[11px] font-medium leading-relaxed" style={{ color: RESULT_COLORS[entry.resultType] }}>{entry.result}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
