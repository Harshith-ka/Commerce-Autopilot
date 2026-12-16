"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const PRODUCTS = [
  { name: "Premium Leather Wallet", price: "₹1,499", oldPrice: "₹1,299", badge: "Best Seller", img: "🧳", changed: true },
  { name: "Canvas Backpack Pro",    price: "₹2,499", badge: "New",        img: "🎒", changed: false },
  { name: "Slim Card Holder",       price: "₹699",   badge: "Sale",       img: "💳", changed: false },
  { name: "Travel Duffel Bag",      price: "₹3,999", badge: "",           img: "👜", changed: false },
  { name: "Laptop Sleeve",          price: "₹899",   badge: "Trending",   img: "💼", changed: false },
  { name: "Mini Crossbody",         price: "₹1,799", badge: "",           img: "👛", changed: false },
];

export default function StorePreview({ device }: { device: "desktop" | "tablet" | "mobile" }) {
  const { timeline } = useAppStore();
  const [editingAnimation, setEditingAnimation] = useState(false);
  const [diffMode, setDiffMode] = useState<"live" | "before" | "after" | "split">("live");
  const [highlightChanges, setHighlightChanges] = useState(false);

  useEffect(() => {
    if (timeline[0]?.status === "approved") {
      setEditingAnimation(true);
      setTimeout(() => setEditingAnimation(false), 3000);
    }
  }, [timeline]);

  const deviceWidths = { desktop: "100%", tablet: "768px", mobile: "390px" };
  const maxW = deviceWidths[device];

  const isBefore = diffMode === "before";
  const heroHeadline = isBefore ? "Quality Bags for Every Journey" : "Crafted for the Modern Explorer";
  const heroCta = isBefore ? "Shop Now" : "Explore Collection";
  const heroSubtitle = isBefore
    ? "Browse our collection of bags and wallets."
    : "Premium leather goods designed for those who move with purpose. Built to last a lifetime.";

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Diff controls */}
      <div className="flex items-center gap-2 px-4 py-2 border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <div className="flex gap-1 glass rounded-lg p-0.5">
          {([["live","Live"],["before","Before"],["after","After"],["split","Split"]] as const).map(([v, l]) => (
            <button key={v} onClick={() => { setDiffMode(v); setHighlightChanges(v !== "live"); }}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium transition-all"
              style={{ background: diffMode === v ? "rgba(124,58,237,0.2)" : "transparent", color: diffMode === v ? "#a78bfa" : "rgba(255,255,255,0.3)" }}>
              {l}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-1.5 text-[11px] text-white/30 cursor-pointer ml-2">
          <input type="checkbox" checked={highlightChanges} onChange={e => setHighlightChanges(e.target.checked)} className="w-3 h-3 accent-purple-500" />
          Highlight changes
        </label>
        {editingAnimation && (
          <div className="ml-auto flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg"
            style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.25)" }}>
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#7c3aed" }} />
            AI Editing...
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto">
        {diffMode === "split" ? (
          /* Split view */
          <div className="flex h-full min-h-0">
            <div className="flex-1 overflow-auto border-r p-2" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
              <div className="text-[10px] text-center text-white/25 mb-2 font-medium uppercase tracking-wider">Before</div>
              <MiniStore before={true} device={device} highlight={highlightChanges} />
            </div>
            <div className="flex-1 overflow-auto p-2">
              <div className="text-[10px] text-center text-white/25 mb-2 font-medium uppercase tracking-wider">After</div>
              <MiniStore before={false} device={device} highlight={highlightChanges} />
            </div>
          </div>
        ) : (
          /* Single view */
          <div className="flex justify-center p-4">
            <div className="transition-all duration-500" style={{ width: maxW, maxWidth: "100%" }}>
              {/* Browser chrome */}
              <div className="rounded-t-xl overflow-hidden" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderBottom: "none" }}>
                <div className="flex items-center gap-2 px-4 py-3">
                  <div className="flex gap-1.5">{["#ef4444","#f59e0b","#10b981"].map(c => <div key={c} className="w-3 h-3 rounded-full" style={{ background: c }} />)}</div>
                  <div className="flex-1 mx-4 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-white/30" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>
                    yourstore.store
                  </div>
                  {isBefore && <span className="text-[10px] px-2 py-0.5 rounded text-white/30" style={{ background: "rgba(107,114,128,0.2)" }}>Before AI</span>}
                  {diffMode === "after" && <span className="text-[10px] px-2 py-0.5 rounded" style={{ background: "rgba(16,185,129,0.2)", color: "#10b981" }}>AI Optimised</span>}
                </div>
              </div>

              {/* Store */}
              <div className="overflow-hidden rounded-b-xl" style={{ border: "1px solid rgba(255,255,255,0.07)", borderTop: "none", background: "#0f0f17" }}>
                {/* Nav */}
                <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                  <span className="font-bold text-white text-sm tracking-wide">LUXE BAGS</span>
                  {device !== "mobile" && (
                    <div className="flex gap-6 text-xs text-white/40">
                      {["New Arrivals","Bags","Wallets","Travel","Sale"].map(item => <span key={item} className="cursor-pointer hover:text-white/70 transition-colors">{item}</span>)}
                    </div>
                  )}
                  <div className="flex gap-3 text-white/40 text-xs"><span>🔍</span><span>🛒 2</span></div>
                </div>

                {/* Hero */}
                <motion.div className="relative px-6 py-12 overflow-hidden"
                  style={{ background: isBefore ? "#111118" : "linear-gradient(135deg, #1a0a2e 0%, #0d0d1a 50%, #0a1a2e 100%)" }}
                  animate={editingAnimation ? { opacity: [1, 0.7, 1] } : {}}>
                  {highlightChanges && (
                    <div className="absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full z-10 animate-pulse"
                      style={{ background: diffMode === "before" ? "rgba(107,114,128,0.6)" : "rgba(124,58,237,0.8)", color: "white" }}>
                      {diffMode === "before" ? "Original" : "✦ AI Changed"}
                    </div>
                  )}
                  {!isBefore && <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 70% 50%, rgba(124,58,237,0.15), transparent 60%)" }} />}
                  <div className="relative z-10 max-w-md">
                    {!isBefore && <div className="inline-block text-xs px-3 py-1 rounded-full mb-4" style={{ background: "rgba(124,58,237,0.2)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.3)" }}>New Collection 2024</div>}
                    <h1 className="text-3xl font-bold text-white leading-tight mb-4"
                      style={{ outline: highlightChanges && !isBefore ? "1px dashed rgba(124,58,237,0.5)" : "none", padding: highlightChanges && !isBefore ? "2px 4px" : "0", borderRadius: 4 }}>
                      {heroHeadline}
                    </h1>
                    <p className="text-white/50 text-sm mb-6 leading-relaxed">{heroSubtitle}</p>
                    <div className="flex gap-3">
                      <button className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                        style={{ background: isBefore ? "#374151" : "linear-gradient(135deg, #7c3aed, #4c1d95)", outline: highlightChanges && !isBefore ? "1px dashed rgba(124,58,237,0.5)" : "none" }}>
                        {heroCta}
                      </button>
                      {!isBefore && <button className="px-5 py-2.5 rounded-xl text-sm font-medium text-white/60" style={{ border: "1px solid rgba(255,255,255,0.15)" }}>View Collection</button>}
                    </div>
                  </div>
                </motion.div>

                {/* Products */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-white/80">Bestsellers</h2>
                    <span className="text-xs text-white/30">View all →</span>
                  </div>
                  <div className={`grid gap-4 ${device === "mobile" ? "grid-cols-2" : "grid-cols-3"}`}>
                    {PRODUCTS.slice(0, device === "mobile" ? 4 : 6).map((product) => (
                      <motion.div key={product.name} whileHover={{ y: -2 }}
                        className="rounded-2xl overflow-hidden cursor-pointer relative"
                        style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${highlightChanges && product.changed && !isBefore ? "rgba(124,58,237,0.4)" : "rgba(255,255,255,0.06)"}` }}>
                        {highlightChanges && product.changed && !isBefore && (
                          <div className="absolute top-1 left-1 text-[8px] px-1.5 py-0.5 rounded-full z-10" style={{ background: "rgba(124,58,237,0.8)", color: "white" }}>changed</div>
                        )}
                        <div className="relative h-28 flex items-center justify-center text-4xl" style={{ background: "rgba(255,255,255,0.02)" }}>
                          {product.img}
                          {product.badge && <div className="absolute top-2 right-2 text-[9px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: product.badge === "Sale" ? "rgba(239,68,68,0.8)" : product.badge === "New" ? "rgba(16,185,129,0.8)" : "rgba(124,58,237,0.8)", color: "white" }}>{product.badge}</div>}
                        </div>
                        <div className="p-3">
                          <p className="text-xs font-medium text-white/75 truncate">{product.name}</p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <p className="text-xs font-bold" style={{ color: "#a78bfa" }}>{isBefore && product.changed ? product.oldPrice : product.price}</p>
                            {!isBefore && product.changed && <p className="text-[9px] text-white/25 line-through">{product.oldPrice}</p>}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Trust bar */}
                {device !== "mobile" && (
                  <div className="flex justify-around px-6 py-4 border-t text-center" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                    {[{icon:"🚚",label:"Free Shipping",sub:"Over ₹999"},{icon:"↩️",label:"Easy Returns",sub:"30-day policy"},{icon:"🔒",label:"Secure Payment",sub:"256-bit SSL"},{icon:"⭐",label:"4.9/5 Rating",sub:"12,400 reviews"}].map(item => (
                      <div key={item.label} className="flex flex-col items-center gap-1">
                        <span className="text-lg">{item.icon}</span>
                        <span className="text-xs font-medium text-white/60">{item.label}</span>
                        <span className="text-[10px] text-white/25">{item.sub}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Metrics strip */}
              <div className="mt-3 flex gap-2 flex-wrap">
                {[{label:"SEO Score",value:"94/100",color:"#10b981"},{label:"Page Speed",value:"92",color:"#06b6d4"},{label:"Conversion",value:"3.8%",color:"#a78bfa"},{label:"Bounce Rate",value:"38%",color:"#f59e0b"}].map(m => (
                  <div key={m.label} className="px-3 py-1.5 rounded-xl glass text-xs flex items-center gap-2">
                    <span className="text-white/35">{m.label}</span>
                    <span className="font-bold" style={{ color: m.color }}>{m.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniStore({ before, device, highlight }: { before: boolean; device: string; highlight: boolean }) {
  return (
    <div className="rounded-xl overflow-hidden text-[10px]" style={{ background: "#0f0f17", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="px-4 py-3" style={{ background: before ? "#111118" : "linear-gradient(135deg, #1a0a2e, #0a1a2e)" }}>
        <div className="font-bold text-white/80 mb-1 text-xs">{before ? "Quality Bags for Every Journey" : "Crafted for the Modern Explorer"}</div>
        <div className="text-white/40 mb-3">{before ? "Browse our collection." : "Premium leather goods built to last."}</div>
        <div className="inline-block px-3 py-1.5 rounded-lg text-white font-semibold" style={{ background: before ? "#374151" : "linear-gradient(135deg,#7c3aed,#4c1d95)", outline: highlight && !before ? "1px dashed rgba(124,58,237,0.6)" : "none" }}>
          {before ? "Shop Now" : "Explore Collection"}
        </div>
      </div>
      <div className="p-3 grid grid-cols-2 gap-2">
        {["🧳","🎒","💳","👜"].map((e, i) => (
          <div key={i} className="rounded-lg p-2 text-center" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${highlight && !before && i === 0 ? "rgba(124,58,237,0.4)" : "rgba(255,255,255,0.06)"}` }}>
            <div className="text-xl">{e}</div>
            <div className="text-white/40 mt-1">{!before && i === 0 ? "₹1,499" : ["₹1,299","₹2,499","₹699","₹3,999"][i]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
