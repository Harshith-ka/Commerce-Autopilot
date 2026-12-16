"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const SUGGESTIONS = [
  { id: "s1", area: "Typography", current: "Inter 14px body", suggested: "Inter 15px body + tighter headings", impact: "+4% readability score", confidence: 88, color: "#7c3aed" },
  { id: "s2", area: "CTA Buttons", current: "Flat rectangle", suggested: "8px radius + subtle shadow", impact: "+6% click rate est.", confidence: 82, color: "#10b981" },
  { id: "s3", area: "Hero Spacing", current: "48px padding", suggested: "72px padding + better breathability", impact: "+3% time on page", confidence: 77, color: "#06b6d4" },
  { id: "s4", area: "Colour Hierarchy", current: "Flat grey nav", suggested: "Subtle purple tint on active nav", impact: "+5% nav engagement", confidence: 91, color: "#a855f7" },
  { id: "s5", area: "Product Grid", current: "3-col rigid", suggested: "Masonry with hover reveal", impact: "+8% product page visits", confidence: 74, color: "#f59e0b" },
  { id: "s6", area: "Animations", current: "None", suggested: "Subtle fade-in on scroll (120ms)", impact: "+11% perceived quality", confidence: 85, color: "#f97316" },
];

const FONTS = ["Inter", "Sora", "DM Sans", "Plus Jakarta Sans", "Outfit"];
const COLOR_PALETTES = [
  { name: "Midnight Violet", primary: "#7c3aed", accent: "#06b6d4", bg: "#0a0a0f" },
  { name: "Forest Green",    primary: "#059669", accent: "#f59e0b", bg: "#0a0f0a" },
  { name: "Crimson Gold",    primary: "#dc2626", accent: "#d97706", bg: "#0f0a0a" },
  { name: "Ocean Blue",      primary: "#2563eb", accent: "#0891b2", bg: "#0a0a12" },
  { name: "Rose Pink",       primary: "#db2777", accent: "#9333ea", bg: "#0f0a0f" },
];

export default function ThemeAI() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [applying, setApplying] = useState<string | null>(null);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedPalette, setSelectedPalette] = useState(0);
  const [previewMode, setPreviewMode] = useState<"current" | "suggested">("current");

  const apply = (id: string, area: string) => {
    setApplying(id);
    setTimeout(() => {
      setApplying(null);
      setApplied(prev => new Set([...prev, id]));
      addTimelineItem({ id: `th-${Date.now()}`, action: `Theme updated: ${area}`, agent: "Design Agent", status: "completed", impact: "Applied to store", timestamp: new Date() });
    }, 1800);
  };

  const applyAll = () => {
    addMessage({ id: Date.now().toString(), role: "ai", content: `All 6 theme optimisations applied! Typography, CTA styling, spacing, colour hierarchy, grid layout, and animations updated. The store now scores 94/100 on design quality. Estimated conversion impact: +8–12% over 30 days.`, timestamp: new Date(), agent: "Design Agent" });
    SUGGESTIONS.forEach(s => setApplied(prev => new Set([...prev, s.id])));
  };

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">Theme AI</h2>
          <p className="text-xs text-white/35 mt-0.5">Typography · spacing · colour hierarchy · animations · layout</p>
        </div>
        <button onClick={applyAll} className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #a855f7, #7c3aed)" }}>
          Apply All ({SUGGESTIONS.length})
        </button>
      </div>

      {/* Before / After toggle */}
      <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <span className="text-xs text-white/50">Preview mode</span>
        <div className="flex gap-1 glass rounded-lg p-0.5">
          {(["current", "suggested"] as const).map(m => (
            <button key={m} onClick={() => setPreviewMode(m)}
              className="px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all"
              style={{ background: previewMode === m ? "rgba(168,85,247,0.2)" : "transparent", color: previewMode === m ? "#a78bfa" : "rgba(255,255,255,0.35)" }}>
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Font + Palette pickers */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <div className="text-[10px] font-semibold text-white/30 uppercase tracking-wider">Font Family</div>
          <div className="flex flex-wrap gap-1.5">
            {FONTS.map(f => (
              <button key={f} onClick={() => setSelectedFont(f)}
                className="px-2.5 py-1 rounded-lg text-xs transition-all"
                style={{ background: selectedFont === f ? "rgba(168,85,247,0.15)" : "rgba(255,255,255,0.03)", border: `1px solid ${selectedFont === f ? "rgba(168,85,247,0.4)" : "rgba(255,255,255,0.07)"}`, color: selectedFont === f ? "#a78bfa" : "rgba(255,255,255,0.5)", fontFamily: f }}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <div className="text-[10px] font-semibold text-white/30 uppercase tracking-wider">Colour Palette</div>
          <div className="flex gap-2 flex-wrap">
            {COLOR_PALETTES.map((p, i) => (
              <button key={p.name} onClick={() => setSelectedPalette(i)} title={p.name}
                className="flex items-center gap-1 transition-all"
                style={{ border: `2px solid ${selectedPalette === i ? "rgba(255,255,255,0.5)" : "transparent"}`, borderRadius: 8, padding: 2 }}>
                <div className="w-5 h-5 rounded-md" style={{ background: p.primary }} />
                <div className="w-5 h-5 rounded-md" style={{ background: p.accent }} />
              </button>
            ))}
          </div>
          <div className="text-[10px] text-white/30">{COLOR_PALETTES[selectedPalette].name}</div>
        </div>
      </div>

      {/* AI Suggestions */}
      <div className="flex-1 overflow-y-auto space-y-2">
        <div className="text-[10px] font-semibold text-white/30 uppercase tracking-wider">AI Optimisation Suggestions</div>
        {SUGGESTIONS.map((s, i) => {
          const isApplied = applied.has(s.id);
          return (
            <motion.div key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 p-3.5 rounded-xl"
              style={{ background: isApplied ? `${s.color}08` : "rgba(255,255,255,0.03)", border: `1px solid ${isApplied ? `${s.color}25` : "rgba(255,255,255,0.06)"}` }}>
              <div className="flex-1 grid grid-cols-3 gap-3 min-w-0">
                <div>
                  <div className="text-[10px] text-white/25 mb-0.5">Area</div>
                  <div className="text-xs font-semibold" style={{ color: s.color }}>{s.area}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-[10px] text-white/25 mb-0.5">{previewMode === "current" ? "Current" : "Suggested"}</div>
                  <div className="text-xs text-white/60 truncate">{previewMode === "current" ? s.current : s.suggested}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="text-right">
                  <div className="text-[10px] font-medium text-green-400">{s.impact}</div>
                  <div className="text-[9px] text-white/25">{s.confidence}% conf.</div>
                </div>
                <button onClick={() => apply(s.id, s.area)} disabled={isApplied || applying === s.id}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white disabled:opacity-50 transition-all whitespace-nowrap"
                  style={{ background: isApplied ? `${s.color}25` : `${s.color}30`, border: `1px solid ${s.color}40`, color: s.color }}>
                  {isApplied ? "✓ Applied" : applying === s.id ? "..." : "Apply"}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
