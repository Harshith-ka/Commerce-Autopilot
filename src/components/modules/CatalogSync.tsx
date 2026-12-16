"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const CHANNELS = [
  { id: "meta",    name: "Meta Shops",       icon: "📘", products: 234, status: "synced",   lastSync: "2 min ago",  errors: 0,  color: "#1877f2" },
  { id: "google",  name: "Google Merchant",  icon: "🔵", products: 234, status: "synced",   lastSync: "5 min ago",  errors: 2,  color: "#4285f4" },
  { id: "amazon",  name: "Amazon",           icon: "📦", products: 187, status: "partial",  lastSync: "1 hr ago",   errors: 47, color: "#ff9900" },
  { id: "flipkart",name: "Flipkart",         icon: "🛍️", products: 201, status: "synced",   lastSync: "12 min ago", errors: 0,  color: "#2874f0" },
  { id: "myntra",  name: "Myntra",           icon: "🛒", products: 0,   status: "not_connected", lastSync: "—",    errors: 0,  color: "#ff3f6c" },
  { id: "tiktok",  name: "TikTok Shop",      icon: "🎵", products: 0,   status: "not_connected", lastSync: "—",    errors: 0,  color: "#69c9d0" },
  { id: "pinterest",name: "Pinterest",       icon: "📌", products: 234, status: "synced",   lastSync: "30 min ago", errors: 0,  color: "#e60023" },
];

export default function CatalogSync() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [syncing, setSyncing] = useState<string | null>(null);
  const [channels, setChannels] = useState(CHANNELS);

  const sync = (id: string, name: string) => {
    setSyncing(id);
    setTimeout(() => {
      setSyncing(null);
      setChannels(prev => prev.map(c => c.id === id ? { ...c, status: "synced", lastSync: "just now", errors: 0, products: 234 } : c));
      addTimelineItem({ id: `cat-${Date.now()}`, action: `Catalog synced to ${name}`, agent: "Catalog Agent", status: "completed", impact: "234 products live", timestamp: new Date() });
    }, 2500);
  };

  const connect = (name: string) => addMessage({
    id: Date.now().toString(), role: "ai",
    content: `Opening ${name} connection wizard. You'll need your seller account credentials. I'll handle the product mapping, image formatting, and compliance checks automatically.`,
    timestamp: new Date(), agent: "Catalog Agent"
  });

  const statusColor = (s: string) => ({ synced: "#10b981", partial: "#f59e0b", not_connected: "#6b7280", error: "#ef4444" })[s] ?? "#6b7280";

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">Catalog Sync</h2>
          <p className="text-xs text-white/35 mt-0.5">Sync products to 7+ marketplaces automatically</p>
        </div>
        <button onClick={() => addMessage({ id: Date.now().toString(), role: "ai", content: "Syncing all connected channels now. This will push any new products and pricing changes to Meta, Google, Amazon, Flipkart, and Pinterest.", timestamp: new Date(), agent: "Catalog Agent" })}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #ec4899, #be185d)" }}>
          Sync All Now
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Products", value: "234", color: "#ec4899" },
          { label: "Channels Live", value: `${channels.filter(c => c.status === "synced").length}/${channels.length}`, color: "#10b981" },
          { label: "Total Errors", value: `${channels.reduce((a, c) => a + c.errors, 0)}`, color: "#f59e0b" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
            className="p-3 rounded-xl text-center" style={{ background: `${s.color}08`, border: `1px solid ${s.color}20` }}>
            <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[10px] text-white/35 mt-0.5">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Channel list */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {channels.map((ch, i) => (
          <motion.div key={ch.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="flex items-center gap-4 p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <span className="text-2xl">{ch.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white/80">{ch.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full capitalize"
                  style={{ background: `${statusColor(ch.status)}15`, color: statusColor(ch.status) }}>
                  {ch.status.replace("_", " ")}
                </span>
              </div>
              <div className="flex gap-3 mt-0.5 text-[10px] text-white/30">
                {ch.products > 0 && <span>{ch.products} products</span>}
                <span>Last sync: {ch.lastSync}</span>
                {ch.errors > 0 && <span className="text-yellow-400">{ch.errors} errors</span>}
              </div>
            </div>
            {ch.status === "not_connected" ? (
              <button onClick={() => connect(ch.name)}
                className="flex-shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-semibold"
                style={{ background: `${ch.color}20`, color: ch.color, border: `1px solid ${ch.color}40` }}>
                Connect
              </button>
            ) : (
              <button onClick={() => sync(ch.id, ch.name)} disabled={syncing === ch.id}
                className="flex-shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-white/50 hover:text-white/80 transition-colors"
                style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
                {syncing === ch.id ? "Syncing..." : "Re-sync"}
              </button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
