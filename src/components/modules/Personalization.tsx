"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const RULES = [
  { id: "r1", trigger: "Returning customer", action: "Show loyalty banner + exclusive offer", active: true, impact: "+8% CVR", color: "#7c3aed" },
  { id: "r2", trigger: "Visitor from Delhi", action: "Show North India delivery timeline", active: true, impact: "+3% CVR", color: "#06b6d4" },
  { id: "r3", trigger: "Mobile device", action: "Compact layout + larger CTA buttons", active: true, impact: "+5% mobile CVR", color: "#10b981" },
  { id: "r4", trigger: "Traffic from Google Ads", action: "Show landing page with matching headline", active: false, impact: "+11% ROAS", color: "#f59e0b" },
  { id: "r5", trigger: "Purchased before", action: "Cross-sell based on order history", active: true, impact: "+18% AOV", color: "#a855f7" },
  { id: "r6", trigger: "Monsoon season", action: "Waterproof bag collection hero", active: false, impact: "+12% seasonal", color: "#f97316" },
  { id: "r7", trigger: "Cart value > ₹2000", action: "Show free shipping progress bar", active: true, impact: "+9% AOV", color: "#25d366" },
  { id: "r8", trigger: "Exit intent detected", action: "Popup with 10-min flash discount", active: true, impact: "-22% bounce", color: "#ef4444" },
];

const SEGMENTS = [
  { name: "High-Value Customers", count: 1240, spend: "₹8,400 avg", color: "#7c3aed" },
  { name: "First-Time Visitors", count: 8920, spend: "—", color: "#06b6d4" },
  { name: "Cart Abandoners", count: 472, spend: "₹1,890 avg", color: "#f59e0b" },
  { name: "Repeat Buyers", count: 3180, spend: "₹4,200 avg", color: "#10b981" },
];

export default function Personalization() {
  const { addMessage } = useAppStore();
  const [rules, setRules] = useState(RULES);

  const toggle = (id: string) => setRules(rs => rs.map(r => r.id === id ? { ...r, active: !r.active } : r));

  const addRule = () => addMessage({
    id: Date.now().toString(), role: "ai",
    content: "New personalisation rule builder is open. Tell me the trigger condition (visitor type, location, device, behavior) and I'll set up the action automatically.",
    timestamp: new Date(), agent: "Personalisation Engine"
  });

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">Personalisation Engine</h2>
          <p className="text-xs text-white/35 mt-0.5">Homepage adapts dynamically per visitor — location · device · history · source</p>
        </div>
        <button onClick={addRule} className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #a855f7, #7c3aed)" }}>
          + Add Rule
        </button>
      </div>

      {/* Audience segments */}
      <div className="grid grid-cols-4 gap-3">
        {SEGMENTS.map((s, i) => (
          <motion.div key={s.name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="p-3 rounded-xl" style={{ background: `${s.color}08`, border: `1px solid ${s.color}20` }}>
            <div className="text-lg font-bold" style={{ color: s.color }}>{s.count.toLocaleString()}</div>
            <div className="text-[10px] text-white/55 mt-0.5 font-medium">{s.name}</div>
            <div className="text-[10px] text-white/25 mt-0.5">{s.spend}</div>
          </motion.div>
        ))}
      </div>

      {/* Rules */}
      <div className="flex-1 overflow-y-auto space-y-2">
        <div className="text-[10px] font-semibold text-white/30 uppercase tracking-wider mb-3">
          Personalisation Rules — {rules.filter(r => r.active).length} active
        </div>
        {rules.map((rule, i) => (
          <motion.div key={rule.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
            className="flex items-center gap-4 p-4 rounded-xl transition-all"
            style={{ background: rule.active ? `${rule.color}06` : "rgba(255,255,255,0.02)", border: `1px solid ${rule.active ? `${rule.color}25` : "rgba(255,255,255,0.05)"}` }}>
            {/* Toggle */}
            <button onClick={() => toggle(rule.id)}
              className="w-9 h-5 rounded-full flex-shrink-0 relative transition-all"
              style={{ background: rule.active ? rule.color : "rgba(255,255,255,0.1)" }}>
              <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all" style={{ left: rule.active ? "calc(100% - 18px)" : 2 }} />
            </button>

            <div className="flex-1 grid grid-cols-2 gap-3">
              <div>
                <div className="text-[10px] text-white/25 mb-0.5">IF</div>
                <div className="text-xs font-medium text-white/70">{rule.trigger}</div>
              </div>
              <div>
                <div className="text-[10px] text-white/25 mb-0.5">THEN</div>
                <div className="text-xs text-white/55">{rule.action}</div>
              </div>
            </div>

            <div className="flex-shrink-0 text-xs font-semibold" style={{ color: rule.color }}>{rule.impact}</div>
          </motion.div>
        ))}
      </div>

      {/* Live preview bar */}
      <div className="p-3 rounded-xl flex items-center gap-3" style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.15)" }}>
        <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#7c3aed" }} />
        <div className="text-xs text-white/50 flex-1">
          <span className="text-white/70 font-medium">Right panel</span> shows your live store. Enable a rule and see the homepage change in real time.
        </div>
        <span className="text-xs px-2 py-1 rounded-lg" style={{ background: "rgba(124,58,237,0.2)", color: "#a78bfa" }}>
          {rules.filter(r => r.active).length} rules live
        </span>
      </div>
    </div>
  );
}
