"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const CAMPAIGNS = [
  { id: "c1", name: "Leather Wallet — Prospecting", platform: "meta", status: "active", budget: 1500, spent: 1120, roas: 4.2, impressions: "84K", clicks: 1240, conversions: 18, cpa: 622, trend: "up" },
  { id: "c2", name: "All Products — Retargeting", platform: "meta", status: "active", budget: 800, spent: 780, roas: 6.8, impressions: "32K", clicks: 890, conversions: 24, cpa: 325, trend: "up" },
  { id: "c3", name: "Performance Max — Shopping", platform: "google", status: "active", budget: 2000, spent: 1640, roas: 3.1, impressions: "210K", clicks: 2100, conversions: 31, cpa: 529, trend: "neutral" },
  { id: "c4", name: "Brand Search", platform: "google", status: "active", budget: 400, spent: 380, roas: 9.4, impressions: "12K", clicks: 560, conversions: 19, cpa: 200, trend: "up" },
  { id: "c5", name: "Diwali Sale — Prospecting", platform: "meta", status: "paused", budget: 3000, spent: 0, roas: 0, impressions: "—", clicks: 0, conversions: 0, cpa: 0, trend: "neutral" },
];

const OPPORTUNITIES = [
  { title: "Shift 40% budget to weekends", impact: "+₹18,000–₹24,000/mo", confidence: 89, reason: "Weekend traffic drives 52% of revenue but only 20% of ad spend" },
  { title: "Launch lookalike audience from top 100 buyers", impact: "+12% ROAS", confidence: 82, reason: "Champion segment CLV 3× average — their lookalike has highest intent" },
  { title: "Add 'Social Proof' creative variant for wallet campaign", impact: "+7% CVR", confidence: 76, reason: "Review-led creatives outperform product-only by 34% in your category" },
  { title: "Enable retargeting for cart abandoners (24h window)", impact: "+₹8,400/mo", confidence: 91, reason: "24h cart abandoners convert at 4× the rate of general retargeting" },
];

const SUMMARY_METRICS = [
  { label: "Total Spend", value: "₹3,920", color: "#f59e0b" },
  { label: "Revenue", value: "₹18,400", color: "#10b981" },
  { label: "Blended ROAS", value: "4.7×", color: "#a78bfa" },
  { label: "Avg CPA", value: "₹435", color: "#06b6d4" },
];

const PLATFORM_ICON: Record<string, string> = { meta: "📘", google: "🔍" };
const PLATFORM_COLOR: Record<string, string> = { meta: "#1877f2", google: "#4285f4" };

export default function AdvertisingAgent() {
  const [activeTab, setActiveTab] = useState<"campaigns"|"opportunities"|"budget">("campaigns");
  const [applying, setApplying] = useState<string | null>(null);
  const [applied, setApplied] = useState<Set<string>>(new Set());

  const apply = (id: string) => {
    setApplying(id);
    setTimeout(() => { setApplying(null); setApplied(a => new Set([...a, id])); }, 1400);
  };

  const totalBudget = CAMPAIGNS.reduce((a, c) => a + c.budget, 0);
  const totalSpent = CAMPAIGNS.reduce((a, c) => a + c.spent, 0);

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-base font-bold text-white/90">Advertising Agent</h2>
          <p className="text-xs text-white/35 mt-0.5">Meta Ads + Google Ads · 5 campaigns · 4.7× blended ROAS</p>
        </div>
        <button className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>
          + New Campaign
        </button>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        {SUMMARY_METRICS.map(m => (
          <div key={m.label} className="p-3 rounded-2xl text-center glass" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="text-base font-bold" style={{ color: m.color }}>{m.value}</div>
            <div className="text-[10px] text-white/30 mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 glass rounded-xl p-1 flex-shrink-0">
        {([["campaigns","Campaigns"],["opportunities","AI Opportunities"],["budget","Budget"]] as const).map(([t, l]) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{ background: activeTab === t ? "rgba(124,58,237,0.15)" : "transparent", color: activeTab === t ? "#a78bfa" : "rgba(255,255,255,0.35)" }}>
            {l}{t === "opportunities" && <span className="ml-1 px-1.5 py-0.5 rounded-full text-[9px]" style={{ background: "rgba(16,185,129,0.2)", color: "#10b981" }}>4</span>}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="space-y-3">

            {activeTab === "campaigns" && CAMPAIGNS.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm">{PLATFORM_ICON[c.platform]}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white/80 truncate">{c.name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full capitalize"
                          style={{ background: c.status === "active" ? "rgba(16,185,129,0.15)" : "rgba(107,114,128,0.15)", color: c.status === "active" ? "#10b981" : "#6b7280" }}>
                          {c.status}
                        </span>
                        <span className="text-[9px] text-white/25">₹{c.spent.toLocaleString()} / ₹{c.budget.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold" style={{ color: c.roas > 4 ? "#10b981" : c.roas > 2 ? "#f59e0b" : "#ef4444" }}>
                      {c.roas > 0 ? `${c.roas}×` : "—"}
                    </div>
                    <div className="text-[10px] text-white/25">ROAS</div>
                  </div>
                </div>

                {c.status === "active" && (
                  <>
                    <div className="h-1.5 rounded-full overflow-hidden mb-3" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <div className="h-full rounded-full" style={{ width: `${(c.spent / c.budget) * 100}%`, background: PLATFORM_COLOR[c.platform] }} />
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[["Impressions", c.impressions], ["Clicks", c.clicks.toLocaleString()], ["Conversions", c.conversions], ["CPA", `₹${c.cpa}`]].map(([l, v]) => (
                        <div key={l as string} className="text-center">
                          <div className="text-xs font-semibold text-white/70">{v}</div>
                          <div className="text-[9px] text-white/25">{l}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {c.status === "paused" && (
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-white/35">Scheduled for Diwali campaign — ready to launch</span>
                    <button className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>Launch</button>
                  </div>
                )}
              </motion.div>
            ))}

            {activeTab === "opportunities" && OPPORTUNITIES.map((o, i) => (
              <motion.div key={o.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="p-4 rounded-2xl" style={{ background: "rgba(16,185,129,0.04)", border: "1px solid rgba(16,185,129,0.18)" }}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="font-semibold text-xs text-white/80 flex-1">{o.title}</div>
                  <div className="flex-shrink-0 text-right">
                    <div className="text-xs font-bold text-green-400">{o.impact}</div>
                    <div className="text-[10px] text-white/25">{o.confidence}% confidence</div>
                  </div>
                </div>
                <p className="text-[11px] text-white/45 mb-3 leading-relaxed">{o.reason}</p>
                <div className="h-1 rounded-full overflow-hidden mb-3" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div className="h-full rounded-full" style={{ width: `${o.confidence}%`, background: "#10b981" }} />
                </div>
                <div className="flex justify-end">
                  {applied.has(o.title) ? (
                    <span className="text-[11px] text-green-400">✓ Applied</span>
                  ) : (
                    <button onClick={() => apply(o.title)} disabled={applying === o.title}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white"
                      style={{ background: applying === o.title ? "rgba(124,58,237,0.3)" : "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>
                      {applying === o.title ? "Applying..." : "Apply Now"}
                    </button>
                  )}
                </div>
              </motion.div>
            ))}

            {activeTab === "budget" && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl glass" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-semibold text-white/75">Monthly Budget</span>
                    <span className="text-lg font-bold text-white/90">₹{totalBudget.toLocaleString()}</span>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <div className="h-full rounded-full" style={{ width: `${(totalSpent / totalBudget) * 100}%`, background: "linear-gradient(to right,#7c3aed,#06b6d4)" }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-white/30 mt-1">
                    <span>₹{totalSpent.toLocaleString()} spent</span>
                    <span>₹{(totalBudget - totalSpent).toLocaleString()} remaining</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {[["Meta Ads", 2300, 1900, "#1877f2"], ["Google Ads", 2400, 2020, "#4285f4"]].map(([platform, budget, spent, color]) => (
                    <div key={platform as string} className="p-3.5 rounded-xl glass" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div className="flex justify-between mb-2">
                        <span className="text-xs text-white/70">{platform}</span>
                        <span className="text-xs font-semibold text-white/80">₹{(spent as number).toLocaleString()} / ₹{(budget as number).toLocaleString()}</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                        <div className="h-full rounded-full" style={{ width: `${((spent as number) / (budget as number)) * 100}%`, background: color as string }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-2xl" style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.20)" }}>
                  <div className="text-xs font-semibold text-purple-400 mb-2">✦ AI Budget Recommendation</div>
                  <p className="text-[11px] text-white/60 leading-relaxed mb-3">Based on this week's performance, shifting ₹500/day from weekdays to weekends (Fri–Sun) is estimated to add ₹18,000–₹24,000/month in additional revenue. Your weekend traffic converts 3.2× better but currently receives only 20% of your budget.</p>
                  <button className="w-full py-2 rounded-xl text-xs font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>Apply Weekend Budget Shift</button>
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
