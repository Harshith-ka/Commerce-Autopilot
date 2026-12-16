"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const SEO_METRICS = [
  { label: "Overall SEO Score",  value: 94, max: 100, color: "#10b981", unit: "/100" },
  { label: "AI Search Score",    value: 78, max: 100, color: "#06b6d4", unit: "/100" },
  { label: "Page Speed",         value: 91, max: 100, color: "#a855f7", unit: "/100" },
  { label: "Core Web Vitals",    value: 86, max: 100, color: "#f59e0b", unit: "/100" },
  { label: "Backlinks",          value: 412, max: 500, color: "#7c3aed", unit: "" },
  { label: "Indexed Pages",      value: 234, max: 250, color: "#10b981", unit: "" },
];

const KEYWORDS = [
  { kw: "leather wallet for men", pos: 4, vol: "22K", change: 2, intent: "Buy" },
  { kw: "slim bifold wallet india", pos: 1, vol: "8.4K", change: 0, intent: "Buy" },
  { kw: "rfid blocking wallet", pos: 7, vol: "18K", change: -3, intent: "Buy" },
  { kw: "best canvas backpack", pos: 12, vol: "34K", change: 5, intent: "Research" },
  { kw: "premium travel bag", pos: 6, vol: "11K", change: 1, intent: "Buy" },
  { kw: "minimalist wallet", pos: 9, vol: "29K", change: -1, intent: "Browse" },
];

const AEO_SOURCES = [
  { name: "ChatGPT", visible: true, score: 82 },
  { name: "Perplexity", visible: true, score: 76 },
  { name: "Google AI Overview", visible: false, score: 0 },
  { name: "Claude", visible: true, score: 88 },
  { name: "Gemini", visible: false, score: 0 },
];

const OPPORTUNITIES = [
  { title: 'Target "best wallet for travel" cluster', impact: "+2,400 monthly visits", effort: "Low", type: "keyword" },
  { title: "Add FAQ schema to 18 product pages", impact: "+15% AI search visibility", effort: "Low", type: "schema" },
  { title: "Build 3 comparison articles vs competitors", impact: "+12 ranking positions avg", effort: "Medium", type: "content" },
  { title: "Fix 7 broken internal links", impact: "Crawl efficiency +8%", effort: "Low", type: "technical" },
  { title: "Compress hero images (avg 340KB)", impact: "LCP -0.4s, Core Vitals +6pts", effort: "Low", type: "speed" },
];

export default function SEOAgent() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [activeTab, setActiveTab] = useState<"overview" | "keywords" | "aeo" | "opportunities">("overview");
  const [fixing, setFixing] = useState<string | null>(null);

  const fix = (title: string) => {
    setFixing(title);
    setTimeout(() => {
      setFixing(null);
      addTimelineItem({ id: `seo-${Date.now()}`, action: title, agent: "SEO Agent", status: "completed", impact: "Applied", timestamp: new Date() });
      addMessage({ id: Date.now().toString(), role: "ai", content: `Done! "${title}" has been applied to your store. You should see results in Google Search Console within 3–5 days.`, timestamp: new Date(), agent: "SEO Agent" });
    }, 2200);
  };

  const TABS = ["overview", "keywords", "aeo", "opportunities"] as const;

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">SEO + AEO Agent</h2>
          <p className="text-xs text-white/35 mt-0.5">Search & AI Engine Optimisation — updated 12 min ago</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium" style={{ background: "rgba(16,185,129,0.12)", color: "#10b981", border: "1px solid rgba(16,185,129,0.25)" }}>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#10b981" }} />
          Monitoring Live
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass rounded-xl p-1 flex-shrink-0">
        {TABS.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
            style={{ background: activeTab === t ? "rgba(6,182,212,0.15)" : "transparent", color: activeTab === t ? "#06b6d4" : "rgba(255,255,255,0.35)", border: activeTab === t ? "1px solid rgba(6,182,212,0.3)" : "1px solid transparent" }}>
            {t === "aeo" ? "AI Search" : t}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>

            {activeTab === "overview" && (
              <div className="grid grid-cols-2 gap-3">
                {SEO_METRICS.map((m, i) => (
                  <motion.div key={m.label} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                    className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="text-[10px] text-white/30 mb-2">{m.label}</div>
                    <div className="text-2xl font-bold mb-2" style={{ color: m.color }}>{m.value}{m.unit}</div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${(m.value / m.max) * 100}%` }} transition={{ delay: i * 0.05 + 0.3, duration: 0.6 }} style={{ background: m.color }} />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === "keywords" && (
              <div className="space-y-2">
                <div className="grid grid-cols-5 gap-2 px-3 pb-1 text-[10px] text-white/25 font-medium uppercase tracking-wider">
                  <div className="col-span-2">Keyword</div><div>Position</div><div>Volume</div><div>Intent</div>
                </div>
                {KEYWORDS.map((k, i) => (
                  <motion.div key={k.kw} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="grid grid-cols-5 gap-2 items-center p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div className="col-span-2 text-xs text-white/70 font-medium">{k.kw}</div>
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-bold" style={{ color: k.pos <= 3 ? "#10b981" : k.pos <= 10 ? "#f59e0b" : "#6b7280" }}>#{k.pos}</span>
                      {k.change !== 0 && <span className="text-[9px]" style={{ color: k.change > 0 ? "#10b981" : "#ef4444" }}>{k.change > 0 ? `↑${k.change}` : `↓${Math.abs(k.change)}`}</span>}
                    </div>
                    <div className="text-xs text-white/45">{k.vol}</div>
                    <div className="text-[10px] px-1.5 py-0.5 rounded-full text-center w-fit"
                      style={{ background: k.intent === "Buy" ? "rgba(16,185,129,0.15)" : k.intent === "Research" ? "rgba(6,182,212,0.15)" : "rgba(107,114,128,0.15)", color: k.intent === "Buy" ? "#10b981" : k.intent === "Research" ? "#06b6d4" : "#9ca3af" }}>
                      {k.intent}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === "aeo" && (
              <div className="space-y-4">
                <p className="text-xs text-white/40 leading-relaxed">AEO (Answer Engine Optimisation) tracks your visibility in AI-powered search tools like ChatGPT, Perplexity, Gemini, and Google AI Overviews.</p>
                <div className="space-y-3">
                  {AEO_SOURCES.map((s, i) => (
                    <motion.div key={s.name} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                      className="flex items-center gap-4 p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${s.visible ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.1)"}` }}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white/75">{s.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: s.visible ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.12)", color: s.visible ? "#10b981" : "#ef4444" }}>
                            {s.visible ? "Visible" : "Not Found"}
                          </span>
                        </div>
                        {s.visible && (
                          <div className="mt-2 flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                              <div className="h-full rounded-full" style={{ width: `${s.score}%`, background: "#06b6d4" }} />
                            </div>
                            <span className="text-xs font-bold" style={{ color: "#06b6d4" }}>{s.score}%</span>
                          </div>
                        )}
                        {!s.visible && <p className="text-[10px] text-white/30 mt-1">AI can't find your store. Add FAQ schema + entity markup to fix this.</p>}
                      </div>
                      {!s.visible && (
                        <button onClick={() => addMessage({ id: Date.now().toString(), role: "ai", content: `I'll optimise your content for ${s.name} visibility — adding structured data, entity definitions, and answer-optimised FAQ blocks. This typically takes 7–14 days to reflect.`, timestamp: new Date(), agent: "SEO Agent" })}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white" style={{ background: "rgba(124,58,237,0.3)", border: "1px solid rgba(124,58,237,0.4)" }}>
                          Fix
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "opportunities" && (
              <div className="space-y-3">
                {OPPORTUNITIES.map((o, i) => (
                  <motion.div key={o.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    className="p-4 rounded-xl flex items-start gap-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full capitalize" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa" }}>{o.type}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: o.effort === "Low" ? "rgba(16,185,129,0.12)" : "rgba(245,158,11,0.12)", color: o.effort === "Low" ? "#10b981" : "#f59e0b" }}>{o.effort} effort</span>
                      </div>
                      <p className="text-xs font-medium text-white/75">{o.title}</p>
                      <p className="text-[11px] text-green-400 mt-0.5">{o.impact}</p>
                    </div>
                    <button onClick={() => fix(o.title)} disabled={fixing === o.title}
                      className="flex-shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white transition-all disabled:opacity-50"
                      style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
                      {fixing === o.title ? "Fixing..." : "Fix Now"}
                    </button>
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
