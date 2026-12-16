"use client";
import { useState } from "react";
import { motion } from "framer-motion";

const STORES = [
  { id: "s1", name: "Luxe Bags", domain: "luxebags.store", logo: "🧳", revenue: "₹2,34,500", change: "+12%", orders: 847, alerts: 2, agentActivity: 14, plan: "Growth", status: "healthy" },
  { id: "s2", name: "Tech Haven", domain: "techhaven.in", logo: "💻", revenue: "₹5,12,800", change: "+8%", orders: 1243, alerts: 0, agentActivity: 22, plan: "Growth", status: "healthy" },
  { id: "s3", name: "Green Leaf", domain: "greenleaf.co.in", logo: "🌿", revenue: "₹89,400", change: "-4%", orders: 212, alerts: 3, agentActivity: 6, plan: "Starter", status: "warning" },
  { id: "s4", name: "Spark Kids", domain: "sparkkids.store", logo: "🎠", revenue: "₹1,78,200", change: "+21%", orders: 531, alerts: 0, agentActivity: 11, plan: "Growth", status: "healthy" },
  { id: "s5", name: "FitZone", domain: "fitz.in", logo: "🏋️", revenue: "₹3,44,100", change: "+5%", orders: 921, alerts: 1, agentActivity: 18, plan: "Growth", status: "healthy" },
];

const TOTAL_REVENUE = STORES.reduce((a, s) => a + parseInt(s.revenue.replace(/[₹,]/g, "")), 0);

export default function AgencyDashboard() {
  const [view, setView] = useState<"grid"|"list">("grid");
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-base font-bold text-white/90">Agency Dashboard</h2>
          <p className="text-xs text-white/35 mt-0.5">{STORES.length} stores managed · ₹{(TOTAL_REVENUE / 100000).toFixed(1)}L total revenue this week</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex glass rounded-lg p-0.5">
            {(["grid","list"] as const).map(v => (
              <button key={v} onClick={() => setView(v)} className="px-2.5 py-1 rounded-md text-[11px] font-medium transition-all"
                style={{ background: view === v ? "rgba(124,58,237,0.2)" : "transparent", color: view === v ? "#a78bfa" : "rgba(255,255,255,0.3)" }}>
                {v === "grid" ? "⊞" : "☰"}
              </button>
            ))}
          </div>
          <button className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>+ Add Store</button>
        </div>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        {[
          { label: "Total Revenue", value: `₹${(TOTAL_REVENUE / 100000).toFixed(1)}L`, color: "#10b981" },
          { label: "Total Orders",  value: STORES.reduce((a,s) => a+s.orders, 0).toLocaleString(), color: "#06b6d4" },
          { label: "AI Actions/day", value: STORES.reduce((a,s) => a+s.agentActivity, 0).toString(), color: "#a78bfa" },
          { label: "Alerts",        value: STORES.reduce((a,s) => a+s.alerts, 0).toString(), color: "#f59e0b" },
        ].map(m => (
          <div key={m.label} className="p-3 rounded-2xl text-center glass" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="text-lg font-bold" style={{ color: m.color }}>{m.value}</div>
            <div className="text-[10px] text-white/30 mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {view === "grid" ? (
          <div className="grid grid-cols-2 gap-3">
            {STORES.map((store, i) => (
              <motion.div key={store.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                onClick={() => setSelected(selected === store.id ? null : store.id)}
                className="p-4 rounded-2xl cursor-pointer transition-all"
                style={{ background: selected === store.id ? "rgba(124,58,237,0.08)" : "rgba(255,255,255,0.03)", border: `1px solid ${selected === store.id ? "rgba(124,58,237,0.30)" : "rgba(255,255,255,0.07)"}` }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{store.logo}</span>
                    <div>
                      <div className="text-xs font-bold text-white/80">{store.name}</div>
                      <div className="text-[10px] text-white/30">{store.domain}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {store.alerts > 0 && (
                      <div className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white" style={{ background: "#ef4444" }}>{store.alerts}</div>
                    )}
                    <div className="w-2 h-2 rounded-full" style={{ background: store.status === "healthy" ? "#10b981" : "#f59e0b" }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div>
                    <div className="text-xs font-bold text-white/80">{store.revenue}</div>
                    <div className="text-[10px] text-white/30">revenue</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold" style={{ color: store.change.startsWith("+") ? "#10b981" : "#ef4444" }}>{store.change}</div>
                    <div className="text-[10px] text-white/30">vs last week</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                    <span className="text-[10px] text-white/35">{store.agentActivity} AI actions today</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa" }}>{store.plan}</span>
                </div>

                {selected === store.id && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                    <div className="flex gap-2">
                      <button className="flex-1 py-2 rounded-xl text-[11px] font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>Open Dashboard</button>
                      <button className="px-3 py-2 rounded-xl text-[11px] text-white/40" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>Share Report</button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {STORES.map((store, i) => (
              <motion.div key={store.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 rounded-2xl glass-interactive cursor-pointer"
                style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                <span className="text-2xl">{store.logo}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white/80">{store.name}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa" }}>{store.plan}</span>
                    {store.alerts > 0 && <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(239,68,68,0.2)", color: "#ef4444" }}>{store.alerts} alerts</span>}
                  </div>
                  <div className="text-[10px] text-white/30">{store.domain}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-white/80">{store.revenue}</div>
                  <div className="text-[10px]" style={{ color: store.change.startsWith("+") ? "#10b981" : "#ef4444" }}>{store.change}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-white/60">{store.orders}</div>
                  <div className="text-[10px] text-white/30">orders</div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: store.status === "healthy" ? "#10b981" : "#f59e0b" }} />
                  <button className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-purple-400" style={{ border: "1px solid rgba(124,58,237,0.25)", background: "rgba(124,58,237,0.08)" }}>Open</button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
