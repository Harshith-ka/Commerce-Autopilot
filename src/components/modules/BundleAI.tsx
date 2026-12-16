"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const BUNDLES = [
  {
    id: "b1", name: "The Traveller Kit", products: ["Premium Leather Wallet", "Travel Duffel Bag", "Laptop Sleeve 15\""],
    originalPrice: 6197, bundlePrice: 4999, savings: 1198, confidence: 91, aovLift: "+₹1,840",
    reason: "Customers who buy the Duffel Bag have a 67% chance of also needing a wallet and laptop sleeve within 30 days.",
    tags: ["Frequently bought together", "High margin"],
  },
  {
    id: "b2", name: "Everyday Carry Combo", products: ["Slim Card Holder", "Premium Leather Wallet"],
    originalPrice: 1998, bundlePrice: 1649, savings: 349, confidence: 84, aovLift: "+₹620",
    reason: "Card holder buyers upsell to wallets at 42% rate when shown together. Bundle removes friction.",
    tags: ["Upsell opportunity"],
  },
  {
    id: "b3", name: "Office Professional Pack", products: ["Canvas Backpack Pro", "Laptop Sleeve 15\"", "Slim Card Holder"],
    originalPrice: 4097, bundlePrice: 3299, savings: 798, confidence: 78, aovLift: "+₹1,100",
    reason: "Office commuters buying the backpack frequently return for the sleeve and card holder separately.",
    tags: ["Repeat buyer pattern"],
  },
  {
    id: "b4", name: "Gift Set — Premium", products: ["Mini Crossbody Bag", "Slim Card Holder"],
    originalPrice: 2498, bundlePrice: 2099, savings: 399, confidence: 73, aovLift: "+₹480",
    reason: "High gift-purchase intent keywords detected in traffic. Festival season bundle opportunity.",
    tags: ["Seasonal", "Gift intent"],
  },
];

const PATTERNS = [
  { pair: "Duffel Bag → Wallet", rate: "67%", orders: 134, color: "#7c3aed" },
  { pair: "Backpack → Laptop Sleeve", rate: "54%", orders: 98, color: "#06b6d4" },
  { pair: "Wallet → Card Holder", rate: "42%", orders: 203, color: "#10b981" },
  { pair: "Crossbody → Wallet", rate: "38%", orders: 87, color: "#f59e0b" },
];

export default function BundleAI() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [launched, setLaunched] = useState<Set<string>>(new Set());
  const [launching, setLaunching] = useState<string | null>(null);
  const [tab, setTab] = useState<"bundles" | "patterns">("bundles");

  const launch = (b: typeof BUNDLES[0]) => {
    setLaunching(b.id);
    setTimeout(() => {
      setLaunching(null);
      setLaunched(prev => new Set([...prev, b.id]));
      addTimelineItem({ id: `bnd-${Date.now()}`, action: `Bundle live: "${b.name}"`, agent: "CEO Agent", status: "completed", impact: b.aovLift + " AOV est.", timestamp: new Date() });
      addMessage({ id: Date.now().toString(), role: "ai", content: `"${b.name}" is now live on your store! Bundle price ₹${b.bundlePrice.toLocaleString()} (saving customers ₹${b.savings}). I've added it to the product pages of all 3 items and created a dedicated bundle collection. Expected AOV lift: ${b.aovLift}.`, timestamp: new Date(), agent: "CEO Agent" });
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">Bundle AI</h2>
          <p className="text-xs text-white/35 mt-0.5">Buying pattern analysis · auto bundle creation · AOV optimisation</p>
        </div>
        <button onClick={() => addMessage({ id: Date.now().toString(), role: "ai", content: "Scanning 6 months of order data for new bundle opportunities. I'll have fresh suggestions ready in a moment.", timestamp: new Date(), agent: "CEO Agent" })}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
          ✦ Discover More
        </button>
      </div>

      <div className="flex gap-1 glass rounded-xl p-1 flex-shrink-0">
        {(["bundles", "patterns"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
            style={{ background: tab === t ? "rgba(124,58,237,0.15)" : "transparent", color: tab === t ? "#a78bfa" : "rgba(255,255,255,0.35)", border: tab === t ? "1px solid rgba(124,58,237,0.3)" : "1px solid transparent" }}>
            {t === "bundles" ? `AI Bundles (${BUNDLES.length})` : "Buying Patterns"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-3">

            {tab === "bundles" && BUNDLES.map((b, i) => {
              const isLive = launched.has(b.id);
              return (
                <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="p-4 rounded-2xl space-y-3"
                  style={{ background: isLive ? "rgba(16,185,129,0.05)" : "rgba(255,255,255,0.03)", border: `1px solid ${isLive ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.07)"}` }}>

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <h3 className="text-sm font-bold text-white/85">{b.name}</h3>
                        {b.tags.map(tag => (
                          <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa" }}>{tag}</span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {b.products.map(p => (
                          <span key={p} className="text-[10px] px-2 py-0.5 rounded-lg text-white/50" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>{p}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="text-lg font-bold text-white/90">₹{b.bundlePrice.toLocaleString()}</div>
                      <div className="text-[10px] text-white/35 line-through">₹{b.originalPrice.toLocaleString()}</div>
                      <div className="text-[10px] text-green-400">Save ₹{b.savings}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-xl text-center" style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.15)" }}>
                      <div className="text-sm font-bold" style={{ color: "#a78bfa" }}>{b.confidence}%</div>
                      <div className="text-[9px] text-white/30">AI Confidence</div>
                    </div>
                    <div className="p-2.5 rounded-xl text-center" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.15)" }}>
                      <div className="text-sm font-bold text-green-400">{b.aovLift}</div>
                      <div className="text-[9px] text-white/30">AOV lift est.</div>
                    </div>
                    <div className="p-2.5 rounded-xl text-center" style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.15)" }}>
                      <div className="text-sm font-bold text-yellow-400">₹{b.savings}</div>
                      <div className="text-[9px] text-white/30">Customer saves</div>
                    </div>
                  </div>

                  <p className="text-[11px] text-white/40 leading-relaxed italic">"{b.reason}"</p>

                  <div className="flex gap-2">
                    <button onClick={() => launch(b)} disabled={isLive || launching === b.id}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-60"
                      style={{ background: isLive ? "rgba(16,185,129,0.25)" : "linear-gradient(135deg, #7c3aed, #4c1d95)", color: isLive ? "#10b981" : "white" }}>
                      {isLive ? "✓ Live on Store" : launching === b.id ? "Launching..." : "Launch Bundle"}
                    </button>
                    <button onClick={() => addMessage({ id: Date.now().toString(), role: "ai", content: `For "${b.name}": I'd suggest also testing a 3-for-2 variant and a gift-wrap add-on. Want me to create those variants?`, timestamp: new Date(), agent: "CEO Agent" })}
                      className="px-4 py-2.5 rounded-xl text-xs text-white/40 hover:text-white/70 transition-colors"
                      style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                      Customise
                    </button>
                  </div>
                </motion.div>
              );
            })}

            {tab === "patterns" && (
              <div className="space-y-4">
                <p className="text-xs text-white/40 leading-relaxed">Based on 6 months of order data — customers who buy product A frequently buy product B within 30 days.</p>
                <div className="space-y-2">
                  {PATTERNS.map((p, i) => (
                    <motion.div key={p.pair} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                      className="flex items-center gap-4 p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div className="flex-1">
                        <div className="text-xs font-semibold text-white/75">{p.pair}</div>
                        <div className="text-[10px] text-white/30 mt-0.5">{p.orders} order pairs analysed</div>
                        <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                          <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: p.rate }} transition={{ delay: i * 0.08 + 0.3, duration: 0.6 }} style={{ background: p.color }} />
                        </div>
                      </div>
                      <div className="text-xl font-bold" style={{ color: p.color }}>{p.rate}</div>
                    </motion.div>
                  ))}
                </div>
                <div className="p-3 rounded-xl" style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.15)" }}>
                  <div className="text-xs text-white/50">AI insight: <span className="text-white/70">The Traveller Kit bundle captures the highest-confidence pattern. Launching it is estimated to increase AOV by 23% for Duffel Bag buyers.</span></div>
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
