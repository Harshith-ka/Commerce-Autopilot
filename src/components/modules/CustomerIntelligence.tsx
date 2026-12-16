"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SEGMENTS = [
  { id: "champions", label: "Champions", icon: "👑", color: "#f59e0b", count: 47, revenue: "₹3,21,400", description: "Bought recently, buy often, highest spenders", clv: "₹12,400", actions: ["Early access", "Ambassador invite", "Exclusive preview"] },
  { id: "loyal", label: "Loyal", icon: "⭐", color: "#10b981", count: 138, revenue: "₹5,82,100", description: "Regular buyers, consistent engagement", clv: "₹4,200", actions: ["Loyalty reward", "Referral program", "Birthday offer"] },
  { id: "at_risk", label: "At Risk", icon: "⚠️", color: "#ef4444", count: 89, revenue: "₹2,14,800", description: "Once high-value, haven't bought recently", clv: "₹6,800", actions: ["Win-back email", "Personal outreach", "Special discount"] },
  { id: "new", label: "New Customers", icon: "✨", color: "#06b6d4", count: 203, revenue: "₹1,89,200", description: "First purchase within last 30 days", clv: "₹880", actions: ["Welcome series", "2nd purchase nudge", "Education content"] },
  { id: "potential", label: "Potential", icon: "🌱", color: "#a855f7", count: 412, revenue: "—", description: "Multiple sessions, no purchase yet", clv: "Unactivated", actions: ["Personalised offer", "Exit-intent popup", "Urgency trigger"] },
  { id: "lost", label: "Lost", icon: "💔", color: "#6b7280", count: 124, revenue: "₹98,400", description: "No purchase in 180+ days", clv: "₹2,100", actions: ["Last-chance offer", "Sunset survey", "Re-permission"] },
];

const TOP_CUSTOMERS = [
  { name: "Rahul M.", orders: 14, ltv: "₹22,400", segment: "champions", lastOrder: "2 days ago", riskScore: 8 },
  { name: "Priya S.", orders: 11, ltv: "₹18,200", segment: "champions", lastOrder: "5 days ago", riskScore: 9 },
  { name: "Amit K.", orders: 8,  ltv: "₹14,600", segment: "loyal",     lastOrder: "12 days ago", riskScore: 7 },
  { name: "Sneha R.", orders: 9, ltv: "₹13,900", segment: "loyal",     lastOrder: "8 days ago", riskScore: 8 },
  { name: "Vikram D.", orders: 6, ltv: "₹9,800",  segment: "at_risk",  lastOrder: "68 days ago", riskScore: 3 },
];

const RFM_DATA = [
  { label: "Recency", value: 72, desc: "Avg days since last purchase: 28", color: "#10b981" },
  { label: "Frequency", value: 58, desc: "Avg orders per customer: 3.2", color: "#06b6d4" },
  { label: "Monetary", value: 81, desc: "Avg CLV: ₹4,200", color: "#a855f7" },
];

const CHURN_ALERTS = [
  { name: "Vikram D.", days: 68, ltv: "₹9,800", probability: 84, recommended: "Personal WhatsApp message + 15% offer" },
  { name: "Kavya N.", days: 55, ltv: "₹7,200", probability: 71, recommended: "Win-back email with new arrivals" },
  { name: "Deepak P.", days: 61, ltv: "₹5,400", probability: 67, recommended: "SMS with exclusive early access" },
];

const SEG_COLOR: Record<string, string> = {
  champions: "#f59e0b", loyal: "#10b981", at_risk: "#ef4444",
  new: "#06b6d4", potential: "#a855f7", lost: "#6b7280",
};

export default function CustomerIntelligence() {
  const [activeTab, setActiveTab] = useState<"segments"|"top"|"rfm"|"churn">("segments");
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);

  const seg = SEGMENTS.find(s => s.id === selectedSegment);

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-base font-bold text-white/90">Customer Intelligence</h2>
          <p className="text-xs text-white/35 mt-0.5">1,013 customers · RFM segmentation · Churn prediction</p>
        </div>
        <div className="flex gap-2">
          {[{ label: "Total Customers", value: "1,013" }, { label: "Avg CLV", value: "₹4,200" }, { label: "Retention 90d", value: "34%" }].map(m => (
            <div key={m.label} className="text-right px-3 py-1.5 rounded-xl glass">
              <div className="text-xs font-bold text-white/80">{m.value}</div>
              <div className="text-[10px] text-white/30">{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass rounded-xl p-1 flex-shrink-0">
        {([["segments","Segments"],["top","Top Customers"],["rfm","RFM Analysis"],["churn","Churn Alerts"]] as const).map(([t, l]) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{ background: activeTab === t ? "rgba(124,58,237,0.15)" : "transparent", color: activeTab === t ? "#a78bfa" : "rgba(255,255,255,0.35)" }}>
            {l}{t === "churn" && <span className="ml-1 px-1.5 py-0.5 rounded-full text-[9px]" style={{ background: "rgba(239,68,68,0.2)", color: "#ef4444" }}>3</span>}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="space-y-3">

            {activeTab === "segments" && (
              <div className="grid grid-cols-2 gap-3">
                {SEGMENTS.map((s, i) => (
                  <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedSegment(selectedSegment === s.id ? null : s.id)}
                    className="p-4 rounded-2xl cursor-pointer transition-all"
                    style={{ background: selectedSegment === s.id ? `${s.color}10` : "rgba(255,255,255,0.03)", border: `1px solid ${selectedSegment === s.id ? s.color + "40" : "rgba(255,255,255,0.07)"}` }}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className="text-base">{s.icon}</span>
                        <div className="text-xs font-bold text-white/80 mt-1">{s.label}</div>
                        <div className="text-[10px] text-white/30">{s.count} customers</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold" style={{ color: s.color }}>{s.revenue !== "—" ? s.revenue : "—"}</div>
                        <div className="text-[10px] text-white/25">revenue</div>
                      </div>
                    </div>
                    <p className="text-[10px] text-white/40 leading-relaxed">{s.description}</p>

                    <AnimatePresence>
                      {selectedSegment === s.id && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                          <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                            <div className="text-[10px] text-white/30 uppercase tracking-wider font-semibold">Avg CLV: <span style={{ color: s.color }}>{s.clv}</span></div>
                            <div className="text-[10px] text-white/40 font-medium">Recommended actions:</div>
                            {s.actions.map(a => (
                              <button key={a} className="w-full text-left text-[10px] px-2.5 py-1.5 rounded-lg transition-all"
                                style={{ background: `${s.color}15`, color: s.color, border: `1px solid ${s.color}30` }}>
                                → {a}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === "top" && (
              <div className="space-y-2">
                <p className="text-[11px] text-white/30 mb-3">Sorted by lifetime value. Click to view full customer timeline.</p>
                {TOP_CUSTOMERS.map((c, i) => (
                  <motion.div key={c.name} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3.5 rounded-2xl glass-interactive cursor-pointer"
                    style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold text-white/40"
                      style={{ background: "rgba(255,255,255,0.05)" }}>#{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white/80">{c.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full capitalize" style={{ background: `${SEG_COLOR[c.segment]}20`, color: SEG_COLOR[c.segment] }}>{c.segment}</span>
                      </div>
                      <div className="text-[10px] text-white/30">{c.orders} orders · Last: {c.lastOrder}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-white/80">{c.ltv}</div>
                      <div className="flex items-center justify-end gap-1 mt-0.5">
                        <div className="text-[9px] text-white/25">Loyalty</div>
                        <div className="w-8 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                          <div className="h-full rounded-full" style={{ width: `${c.riskScore * 10}%`, background: c.riskScore > 7 ? "#10b981" : c.riskScore > 5 ? "#f59e0b" : "#ef4444" }} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === "rfm" && (
              <div className="space-y-4">
                <p className="text-[11px] text-white/40 leading-relaxed">RFM Analysis scores your customer base on Recency, Frequency, and Monetary value — the three most predictive factors of future purchase behaviour.</p>
                {RFM_DATA.map((r, i) => (
                  <motion.div key={r.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                    className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-white/75">{r.label}</span>
                      <span className="text-lg font-bold" style={{ color: r.color }}>{r.value}/100</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden mb-2" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${r.value}%` }} transition={{ delay: i * 0.1 + 0.3, duration: 0.8, ease: "easeOut" }} style={{ background: r.color }} />
                    </div>
                    <p className="text-[11px] text-white/40">{r.desc}</p>
                  </motion.div>
                ))}

                <div className="p-4 rounded-2xl" style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.20)" }}>
                  <div className="text-xs font-semibold text-purple-400 mb-2">✦ AI Interpretation</div>
                  <p className="text-[11px] text-white/60 leading-relaxed">
                    Your customer base is monetarily strong (top 20% of comparable stores) but recency is declining — meaning existing customers are buying less frequently. The biggest opportunity is converting your 412 "Potential" customers who've visited multiple times but not purchased. A targeted offer to this segment could unlock ₹80,000–₹1,20,000 in first-time revenue.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "churn" && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl" style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.15)" }}>
                  <p className="text-[11px] text-white/50">AI has identified <span className="text-red-400 font-semibold">3 high-value customers</span> showing strong churn signals. Acting in the next 48 hours has historically recovered 34% of at-risk spend.</p>
                </div>
                {CHURN_ALERTS.map((c, i) => (
                  <motion.div key={c.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                    className="p-4 rounded-2xl" style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.15)" }}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="text-xs font-semibold text-white/80">{c.name}</div>
                        <div className="text-[10px] text-white/30">Last purchase: {c.days} days ago · LTV {c.ltv}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-red-400">{c.probability}%</div>
                        <div className="text-[10px] text-white/25">churn risk</div>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden mb-3" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <div className="h-full rounded-full" style={{ width: `${c.probability}%`, background: "linear-gradient(to right, #f59e0b, #ef4444)" }} />
                    </div>
                    <div className="text-[10px] text-white/40 mb-2">AI recommends:</div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-white/60 flex-1">{c.recommended}</span>
                      <button className="ml-3 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white flex-shrink-0" style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
                        Act Now
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
