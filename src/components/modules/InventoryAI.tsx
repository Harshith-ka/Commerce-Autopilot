"use client";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const PRODUCTS = [
  { name: "Premium Leather Wallet", stock: 48, reorder: 50, sold7d: 52, daysLeft: 6, status: "critical", forecast: "Out in 6 days" },
  { name: "Canvas Backpack Pro",    stock: 23, reorder: 30, sold7d: 21, daysLeft: 8, status: "low",      forecast: "Out in 8 days" },
  { name: "Slim Card Holder",       stock: 134,reorder: 40, sold7d: 87, daysLeft: 11,status: "ok",       forecast: "Healthy" },
  { name: "Travel Duffel Bag",      stock: 12, reorder: 15, sold7d: 10, daysLeft: 8, status: "low",      forecast: "Reorder soon" },
  { name: "Laptop Sleeve 15\"",     stock: 67, reorder: 30, sold7d: 38, daysLeft: 12,status: "ok",       forecast: "Healthy" },
  { name: "Mini Crossbody Bag",     stock: 5,  reorder: 25, sold7d: 28, daysLeft: 1, status: "critical", forecast: "Out TOMORROW" },
];

const statusColor = (s: string) => s === "critical" ? "#ef4444" : s === "low" ? "#f59e0b" : "#10b981";

export default function InventoryAI() {
  const { addMessage } = useAppStore();

  const reorder = (name: string) => addMessage({
    id: Date.now().toString(), role: "ai",
    content: `Reorder request initiated for "${name}". I'll draft a purchase order based on your last supplier contact and average lead time. Expected delivery: 7–10 business days.`,
    timestamp: new Date(), agent: "Inventory Agent"
  });

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">Inventory AI</h2>
          <p className="text-xs text-white/35 mt-0.5">Demand prediction · stock alerts · reorder recommendations</p>
        </div>
        <div className="flex gap-2">
          {["critical", "low"].map(s => {
            const count = PRODUCTS.filter(p => p.status === s).length;
            if (!count) return null;
            return (
              <div key={s} className="px-3 py-1.5 rounded-xl text-xs font-semibold capitalize"
                style={{ background: `${statusColor(s)}15`, color: statusColor(s), border: `1px solid ${statusColor(s)}30` }}>
                {count} {s}
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Total SKUs", value: "234", color: "#84cc16" },
          { label: "Critical (<7d)", value: `${PRODUCTS.filter(p => p.status === "critical").length}`, color: "#ef4444" },
          { label: "Low Stock", value: `${PRODUCTS.filter(p => p.status === "low").length}`, color: "#f59e0b" },
          { label: "Overstock Risk", value: "3", color: "#06b6d4" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="p-3 rounded-xl text-center" style={{ background: `${s.color}08`, border: `1px solid ${s.color}20` }}>
            <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[10px] text-white/35 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {PRODUCTS.map((p, i) => (
          <motion.div key={p.name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="p-4 rounded-xl" style={{ background: p.status === "critical" ? "rgba(239,68,68,0.05)" : "rgba(255,255,255,0.03)", border: `1px solid ${p.status === "critical" ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.06)"}` }}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white/80">{p.name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full capitalize" style={{ background: `${statusColor(p.status)}15`, color: statusColor(p.status) }}>
                  {p.forecast}
                </span>
              </div>
              {p.status !== "ok" && (
                <button onClick={() => reorder(p.name)}
                  className="text-[11px] px-3 py-1.5 rounded-xl font-semibold text-white"
                  style={{ background: p.status === "critical" ? "linear-gradient(135deg, #ef4444, #b91c1c)" : "linear-gradient(135deg, #f59e0b, #d97706)" }}>
                  Reorder Now
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-3 text-[10px]">
              <div><div className="text-white/25">In Stock</div><div className="font-bold text-white/70 mt-0.5" style={{ color: p.stock < 20 ? statusColor(p.status) : undefined }}>{p.stock}</div></div>
              <div><div className="text-white/25">Reorder At</div><div className="text-white/50 mt-0.5">{p.reorder}</div></div>
              <div><div className="text-white/25">Sold (7d)</div><div className="text-white/50 mt-0.5">{p.sold7d}</div></div>
              <div><div className="text-white/25">Days Left</div><div className="font-bold mt-0.5" style={{ color: statusColor(p.status) }}>{p.daysLeft}d</div></div>
            </div>
            <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${Math.min((p.stock / (p.reorder * 3)) * 100, 100)}%`, background: statusColor(p.status) }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
