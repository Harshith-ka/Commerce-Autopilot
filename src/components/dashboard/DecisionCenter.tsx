"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

type Decision = {
  id: string; title: string; agent: string;
  status: "pending" | "approved" | "completed" | "rejected";
  what: string; why: string; expectedImpact: string;
  confidence: number; dataPoints: string[];
  actualImpact?: string; timestamp: Date;
};

const DECISIONS: Decision[] = [
  {
    id: "d1", title: "Homepage Hero Redesign", agent: "Design Agent", status: "pending" as const,
    what: "Replaced generic hero image with lifestyle shot of leather wallet in office setting. Adjusted CTA from 'Shop Now' to 'Explore Collection'.",
    why: "Heatmap data shows 78% of visitors leave within 3s of landing. A/B test of lifestyle imagery on similar stores showed +7.2% CVR.",
    expectedImpact: "+7% conversion rate, +₹28,000/month",
    confidence: 87, dataPoints: ["14-day heatmap", "Competitor A/B test data", "120ms scroll depth analysis"],
    timestamp: new Date(Date.now() - 1800000),
  },
  {
    id: "d2", title: "Price Increase: Leather Wallet ₹1,299 → ₹1,499", agent: "Pricing Agent", status: "approved" as const,
    what: "Raised price by ₹200 (15.4%). Updated across all 7 connected channels.",
    why: "Competitor analysis: avg market price is ₹1,589. Current price signals low quality. Demand elasticity model shows <4% drop in units at new price.",
    expectedImpact: "+₹18,600/month margin at same volume",
    confidence: 82, dataPoints: ["8 competitor prices", "90-day demand data", "Price sensitivity model"],
    actualImpact: "+₹16,200/month (87% of estimate)",
    timestamp: new Date(Date.now() - 86400000),
  },
  {
    id: "d3", title: "24 Product SEO Optimisations", agent: "SEO Agent", status: "approved" as const,
    what: "Rewrote titles, meta descriptions, and added FAQ schema for 24 top-traffic products.",
    why: "Average SEO score was 58/100. Identified keyword opportunities with combined 44,000 monthly searches.",
    expectedImpact: "+18% organic traffic in 60 days",
    confidence: 79, dataPoints: ["Google Search Console data", "Keyword planner", "Schema validator"],
    actualImpact: "Measuring — 12 days in",
    timestamp: new Date(Date.now() - 172800000),
  },
  {
    id: "d4", title: "WhatsApp Cart Recovery — 47 Carts", agent: "WhatsApp Agent", status: "completed" as const,
    what: "Sent 3-message recovery sequence to 47 abandoned carts over 48 hours.",
    why: "Cart abandonment rate is 62%. WhatsApp recovery shows 28% recovery vs 6% email industry average.",
    expectedImpact: "+₹13,192 recovered (28% rate)",
    confidence: 91, dataPoints: ["Industry benchmark data", "Past 90-day recovery rate"],
    actualImpact: "₹12,400 recovered (26% rate) ✓",
    timestamp: new Date(Date.now() - 259200000),
  },
];

const STATUS_CONFIG = {
  pending:   { color: "#f59e0b", label: "Pending Approval", bg: "rgba(245,158,11,0.1)" },
  approved:  { color: "#06b6d4", label: "Approved",         bg: "rgba(6,182,212,0.1)"  },
  completed: { color: "#10b981", label: "Completed",        bg: "rgba(16,185,129,0.1)" },
  rejected:  { color: "#ef4444", label: "Rejected",         bg: "rgba(239,68,68,0.1)"  },
};

export default function DecisionCenter() {
  const { approveItem, addMessage } = useAppStore();
  const [decisions, setDecisions] = useState<Decision[]>(DECISIONS);
  const [expanded, setExpanded] = useState<string | null>("d1");
  const [undoing, setUndoing] = useState<string | null>(null);

  const approve = (id: string, title: string) => {
    setDecisions(ds => ds.map(d => d.id === id ? { ...d, status: "approved" as const } : d));
    addMessage({ id: Date.now().toString(), role: "ai", content: `"${title}" approved and executing now. I'll report the actual impact in 7 days.`, timestamp: new Date(), agent: "CEO Agent" });
  };

  const reject = (id: string) => setDecisions(ds => ds.map(d => d.id === id ? { ...d, status: "rejected" as const } : d));

  const undo = (id: string, title: string) => {
    setUndoing(id);
    setTimeout(() => {
      setUndoing(null);
      setDecisions(ds => ds.map(d => d.id === id ? { ...d, status: "pending" as const, actualImpact: undefined } : d));
      addMessage({ id: Date.now().toString(), role: "ai", content: `"${title}" has been rolled back. All changes reverted to previous state.`, timestamp: new Date(), agent: "CEO Agent" });
    }, 1800);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden p-6 space-y-5">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-400">
              AUTONOMOUS ENGINE · TELEMETRY LOG
            </span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight mt-1">
            Autonomous Decision Center
          </h2>
          <p className="text-xs text-white/45 mt-0.5">
            Complete executive audit trail — why AI acted, projected vs actual financial impact, confidence model, and instant rollback.
          </p>
        </div>
        <div className="flex gap-2">
          {(["pending", "approved", "completed"] as const).map(s => {
            const count = decisions.filter(d => d.status === s).length;
            if (!count) return null;
            return (
              <span
                key={s}
                className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-lg uppercase tracking-wider border"
                style={{
                  background: STATUS_CONFIG[s].bg,
                  color: STATUS_CONFIG[s].color,
                  borderColor: `${STATUS_CONFIG[s].color}30`,
                }}
              >
                {count} {s}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {decisions.map((d, i) => {
          const cfg = STATUS_CONFIG[d.status];
          const isOpen = expanded === d.id;
          return (
            <motion.div key={d.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="rounded-2xl overflow-hidden"
              style={{ border: `1px solid ${isOpen ? `${cfg.color}30` : "rgba(255,255,255,0.06)"}`, background: isOpen ? `${cfg.color}05` : "rgba(255,255,255,0.02)" }}>

              {/* Header */}
              <button onClick={() => setExpanded(isOpen ? null : d.id)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-white/80">{d.title}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: `${cfg.color}20`, color: cfg.color }}>{cfg.label}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.35)" }}>{d.agent}</span>
                  </div>
                  <div className="text-[10px] text-white/30 mt-0.5">{d.timestamp.toLocaleDateString()} · Confidence {d.confidence}%</div>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2"
                  className="transition-transform flex-shrink-0" style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {/* Expanded detail */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                    <div className="px-4 pb-4 space-y-3 border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <Cell label="What changed" color="#06b6d4">{d.what}</Cell>
                        <Cell label="Why AI did this" color="#a855f7">{d.why}</Cell>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <Cell label="Expected impact" color="#10b981"><span className="font-semibold text-green-400">{d.expectedImpact}</span></Cell>
                        <Cell label="AI Confidence">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                              <div className="h-full rounded-full" style={{ width: `${d.confidence}%`, background: d.confidence > 80 ? "#10b981" : "#f59e0b" }} />
                            </div>
                            <span className="text-xs font-bold text-white/70">{d.confidence}%</span>
                          </div>
                        </Cell>
                        <Cell label={d.actualImpact ? "Actual impact" : "Data used"} color={d.actualImpact ? "#f59e0b" : undefined}>
                          {d.actualImpact
                            ? <span className="text-yellow-400 font-medium">{d.actualImpact}</span>
                            : <div className="flex flex-col gap-0.5">{d.dataPoints.map(p => <span key={p} className="text-[10px] text-white/40">· {p}</span>)}</div>
                          }
                        </Cell>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 pt-1">
                        {d.status === "pending" && (
                          <>
                            <button onClick={() => approve(d.id, d.title)}
                              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
                              style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
                              Approve & Execute
                            </button>
                            <button onClick={() => reject(d.id)}
                              className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 transition-colors"
                              style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                              Decline
                            </button>
                          </>
                        )}
                        {(d.status === "approved" || d.status === "completed") && (
                          <button onClick={() => undo(d.id, d.title)} disabled={undoing === d.id}
                            className="px-4 py-2.5 rounded-xl text-xs text-white/40 hover:text-red-400 transition-colors"
                            style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                            {undoing === d.id ? "Reverting..." : "↩ Undo / Rollback"}
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function Cell({ label, color, children }: { label: string; color?: string; children: React.ReactNode }) {
  return (
    <div
      className="p-3.5 rounded-xl space-y-1.5 bg-[#08090c]/60 border border-white/[0.08] shadow-sm"
    >
      <div
        className="text-[10px] font-mono font-bold uppercase tracking-wider"
        style={{ color: color ?? "#8a91a4" }}
      >
        {label}
      </div>
      <div className="text-xs text-white/80 leading-relaxed font-sans">{children}</div>
    </div>
  );
}
