"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const PRODUCTS = [
  { id: "1", name: "Premium Leather Wallet", current: 1299, suggested: 1499, min: 999, max: 1799, cost: 380, competitor: 1599, demand: "High", margin: 70.7 },
  { id: "2", name: "Canvas Backpack Pro",    current: 2499, suggested: 2299, min: 1899, max: 2999, cost: 820, competitor: 2199, demand: "Medium", margin: 67.1 },
  { id: "3", name: "Slim Card Holder",       current: 699,  suggested: 799,  min: 549,  max: 999,  cost: 180, competitor: 849,  demand: "High", margin: 74.3 },
  { id: "4", name: "Travel Duffel Bag",      current: 3999, suggested: 3799, min: 2999, max: 4499, cost: 1240, competitor: 3599, demand: "Low", margin: 69.0 },
  { id: "5", name: "Laptop Sleeve 15\"",     current: 899,  suggested: 999,  min: 699,  max: 1199, cost: 260, competitor: 1099, demand: "Medium", margin: 71.1 },
];

const RULES = [
  { id: "r1", label: "Never below cost + 30%", active: true, color: "#10b981" },
  { id: "r2", label: "Match competitor if losing sales", active: true, color: "#06b6d4" },
  { id: "r3", label: "Weekend +5% for high-demand items", active: false, color: "#f59e0b" },
  { id: "r4", label: "Flash sale max 25% off", active: true, color: "#a855f7" },
];

export default function PricingAI() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [rules, setRules] = useState(RULES);
  const [applying, setApplying] = useState<string | null>(null);
  const [applied, setApplied] = useState<Set<string>>(new Set());

  const applyPrice = (id: string, name: string, price: number) => {
    setApplying(id);
    setTimeout(() => {
      setApplying(null);
      setApplied(prev => new Set([...prev, id]));
      addTimelineItem({ id: `pr-${Date.now()}`, action: `Price updated: ${name} → ₹${price.toLocaleString()}`, agent: "Pricing Agent", status: "completed", impact: "Margin optimised", timestamp: new Date() });
    }, 1500);
  };

  const applyAll = () => {
    addMessage({ id: Date.now().toString(), role: "ai", content: `Dynamic pricing applied to all ${PRODUCTS.length} products. Expected margin improvement: +2.8% overall. I'll monitor sales velocity and adjust automatically within your rules.`, timestamp: new Date(), agent: "Pricing Agent" });
    PRODUCTS.forEach(p => setApplied(prev => new Set([...prev, p.id])));
  };

  const demandColor = (d: string) => d === "High" ? "#10b981" : d === "Medium" ? "#f59e0b" : "#ef4444";

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">Pricing AI</h2>
          <p className="text-xs text-white/35 mt-0.5">Dynamic pricing · competitor monitoring · margin protection</p>
        </div>
        <button onClick={applyAll} className="px-4 py-2 rounded-xl text-xs font-semibold text-white" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
          Apply All Suggestions
        </button>
      </div>

      {/* Pricing rules */}
      <div className="p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-[10px] font-semibold text-white/30 uppercase tracking-wider mb-2">Pricing Rules</div>
        <div className="flex flex-wrap gap-2">
          {rules.map(r => (
            <button key={r.id} onClick={() => setRules(rs => rs.map(x => x.id === r.id ? { ...x, active: !x.active } : x))}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all"
              style={{ background: r.active ? `${r.color}15` : "rgba(255,255,255,0.03)", border: `1px solid ${r.active ? `${r.color}40` : "rgba(255,255,255,0.07)"}`, color: r.active ? r.color : "rgba(255,255,255,0.3)" }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: r.active ? r.color : "rgba(255,255,255,0.2)" }} />
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product table */}
      <div className="flex-1 overflow-y-auto space-y-2">
        <div className="grid gap-2 px-3 text-[10px] text-white/25 font-medium uppercase tracking-wider"
          style={{ gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr auto" }}>
          <div>Product</div><div>Current</div><div>Suggested</div><div>Competitor</div><div>Margin</div><div>Demand</div><div />
        </div>

        {PRODUCTS.map((p, i) => {
          const diff = p.suggested - p.current;
          const isApplied = applied.has(p.id);
          return (
            <motion.div key={p.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="grid items-center gap-2 p-3 rounded-xl" style={{ gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr auto", background: isApplied ? "rgba(16,185,129,0.05)" : "rgba(255,255,255,0.03)", border: `1px solid ${isApplied ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.05)"}` }}>
              <div className="text-xs font-medium text-white/75 truncate">{p.name}</div>
              <div className="text-xs text-white/50">₹{p.current.toLocaleString()}</div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold" style={{ color: diff > 0 ? "#10b981" : diff < 0 ? "#f59e0b" : "rgba(255,255,255,0.5)" }}>₹{p.suggested.toLocaleString()}</span>
                {diff !== 0 && <span className="text-[9px]" style={{ color: diff > 0 ? "#10b981" : "#f59e0b" }}>{diff > 0 ? `+₹${diff}` : `-₹${Math.abs(diff)}`}</span>}
              </div>
              <div className="text-xs text-white/40">₹{p.competitor.toLocaleString()}</div>
              <div className="text-xs font-medium" style={{ color: p.margin > 70 ? "#10b981" : "#f59e0b" }}>{p.margin.toFixed(1)}%</div>
              <div className="text-[10px] px-1.5 py-0.5 rounded-full w-fit" style={{ background: `${demandColor(p.demand)}15`, color: demandColor(p.demand) }}>{p.demand}</div>
              <button onClick={() => applyPrice(p.id, p.name, p.suggested)} disabled={applying === p.id || isApplied}
                className="px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-all whitespace-nowrap"
                style={{ background: isApplied ? "rgba(16,185,129,0.2)" : "rgba(124,58,237,0.25)", color: isApplied ? "#10b981" : "#a78bfa", border: `1px solid ${isApplied ? "rgba(16,185,129,0.3)" : "rgba(124,58,237,0.35)"}` }}>
                {isApplied ? "✓ Applied" : applying === p.id ? "..." : "Apply"}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Summary bar */}
      <div className="flex gap-4 p-3 rounded-xl" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)" }}>
        {[
          { label: "Est. Margin Lift", value: "+2.8%", color: "#10b981" },
          { label: "Revenue Impact", value: "+₹34,500/mo", color: "#f59e0b" },
          { label: "Products Watched", value: "234", color: "#06b6d4" },
          { label: "Competitors Tracked", value: "8", color: "#a855f7" },
        ].map(s => (
          <div key={s.label} className="flex-1 text-center">
            <div className="text-sm font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[10px] text-white/25 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
