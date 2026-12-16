"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const REVIEWS = [
  { id: "r1", customer: "Rahul M.", rating: 5, product: "Premium Leather Wallet", text: "Absolutely love it! The quality is incredible, feels premium and the stitching is perfect. Got lots of compliments. Will definitely buy again.", date: "2 days ago", sentiment: "positive", replied: false, tags: ["quality", "stitching", "gift"] },
  { id: "r2", customer: "Meena S.", rating: 2, product: "Canvas Backpack Pro", text: "The zipper broke after 2 weeks of normal use. Very disappointed for this price. The strap is also uncomfortable after long use.", date: "1 day ago", sentiment: "negative", replied: false, tags: ["zipper", "durability", "strap"] },
  { id: "r3", customer: "Arjun K.", rating: 4, product: "Slim Card Holder", text: "Nice and slim design. Holds cards well. Leather feels good. Only issue is it takes some time to break in — cards were tight initially.", date: "3 days ago", sentiment: "positive", replied: true, tags: ["design", "leather", "break-in"] },
  { id: "r4", customer: "Priya D.", rating: 1, product: "Travel Duffel Bag", text: "Wrong colour delivered! I ordered black but got brown. Also the delivery took 8 days instead of the promised 3-5. Very poor experience.", date: "4 hours ago", sentiment: "negative", replied: false, tags: ["wrong-item", "delivery", "colour"] },
  { id: "r5", customer: "Vikram T.", rating: 5, product: "Laptop Sleeve", text: "Perfect fit for my MacBook Pro 14. The padding is great, zips smooth, and the material looks premium. Worth every rupee!", date: "5 days ago", sentiment: "positive", replied: true, tags: ["fit", "padding", "macbook"] },
];

const THEMES = [
  { label: "Quality praise", count: 84, trend: "up", color: "#10b981" },
  { label: "Delivery issues", count: 23, trend: "up", color: "#ef4444" },
  { label: "Zipper/hardware", count: 12, trend: "up", color: "#f59e0b" },
  { label: "Gift purchase", count: 67, trend: "up", color: "#06b6d4" },
  { label: "Size accuracy", count: 18, trend: "neutral", color: "#a855f7" },
  { label: "Return experience", count: 8, trend: "down", color: "#10b981" },
];

const AI_RESPONSES: Record<string, string> = {
  r2: `Hi Meena, we're truly sorry to hear about the zipper issue — that's not the experience we design for. We use YKK zippers on all our bags precisely to avoid this, and a failure in 2 weeks is unacceptable. We'll send you a replacement bag via express delivery today, and we'd love to arrange a pickup for the defective one. Please expect a call from our team within 2 hours. — Luxe Bags`,
  r4: `Hi Priya, we sincerely apologise for delivering the wrong colour — that's our error and we take full responsibility. We've already flagged this with our fulfilment team. We're dispatching the correct black bag today with priority shipping, and you can keep the brown one as our apology gift. We're also refunding your shipping cost. This shouldn't have happened. — Luxe Bags`,
};

const SENTIMENT_STATS = [
  { label: "Positive", value: 76, count: "312 reviews", color: "#10b981" },
  { label: "Neutral", value: 14, count: "57 reviews", color: "#06b6d4" },
  { label: "Negative", value: 10, count: "41 reviews", color: "#ef4444" },
];

export default function ReviewIntelligence() {
  const [activeTab, setActiveTab] = useState<"reviews"|"themes"|"sentiment">("reviews");
  const [generating, setGenerating] = useState<string | null>(null);
  const [generated, setGenerated] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);

  const generate = (id: string) => {
    setGenerating(id);
    setTimeout(() => { setGenerating(null); setGenerated(g => new Set([...g, id])); setExpanded(id); }, 1600);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-base font-bold text-white/90">Review Intelligence</h2>
          <p className="text-xs text-white/35 mt-0.5">410 reviews · 4.7★ avg · 2 urgent responses needed</p>
        </div>
        <div className="flex gap-1.5">
          <div className="px-3 py-1.5 rounded-xl glass text-xs"><span className="text-yellow-400">★</span> <span className="font-bold text-white/80">4.7</span> <span className="text-white/30">avg</span></div>
          <div className="px-3 py-1.5 rounded-xl glass text-xs"><span className="font-bold text-white/80">410</span> <span className="text-white/30">reviews</span></div>
        </div>
      </div>

      <div className="flex gap-1 glass rounded-xl p-1 flex-shrink-0">
        {([["reviews","Reviews"],["themes","Themes"],["sentiment","Sentiment"]] as const).map(([t, l]) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{ background: activeTab === t ? "rgba(124,58,237,0.15)" : "transparent", color: activeTab === t ? "#a78bfa" : "rgba(255,255,255,0.35)" }}>
            {l}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="space-y-3">

            {activeTab === "reviews" && REVIEWS.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${r.sentiment === "negative" ? "rgba(239,68,68,0.25)" : "rgba(255,255,255,0.07)"}`, borderLeft: `3px solid ${r.sentiment === "negative" ? "#ef4444" : r.rating === 5 ? "#10b981" : "#06b6d4"}` }}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white/80">{r.customer}</span>
                      <span className="text-[10px] text-white/30">{r.date}</span>
                      {r.replied && <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(16,185,129,0.15)", color: "#10b981" }}>Replied ✓</span>}
                    </div>
                    <div className="text-[10px] text-white/30 mt-0.5">{r.product}</div>
                  </div>
                  <div className="flex gap-0.5 flex-shrink-0">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <span key={idx} className="text-[11px]" style={{ color: idx < r.rating ? "#f59e0b" : "rgba(255,255,255,0.15)" }}>★</span>
                    ))}
                  </div>
                </div>

                <p className="text-[11px] text-white/60 leading-relaxed mb-2">{r.text}</p>

                <div className="flex flex-wrap gap-1 mb-3">
                  {r.tags.map(t => (
                    <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.35)" }}>{t}</span>
                  ))}
                </div>

                {!r.replied && r.sentiment === "negative" && (
                  <div>
                    {!generated.has(r.id) ? (
                      <button onClick={() => generate(r.id)}
                        className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-lg font-medium transition-all"
                        style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.25)" }}
                        disabled={generating === r.id}>
                        {generating === r.id ? (
                          <><span className="w-3 h-3 border border-purple-400/40 border-t-purple-400 rounded-full animate-spin" />Generating...</>
                        ) : "✦ Generate AI Response"}
                      </button>
                    ) : (
                      <AnimatePresence>
                        {expanded === r.id && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-2 space-y-2">
                            <div className="p-3 rounded-xl text-[11px] text-white/60 leading-relaxed"
                              style={{ background: "rgba(124,58,237,0.07)", border: "1px solid rgba(124,58,237,0.20)" }}>
                              <div className="text-[10px] font-semibold text-purple-400 mb-1">✦ AI Draft Response</div>
                              {AI_RESPONSES[r.id]}
                            </div>
                            <div className="flex gap-2">
                              <button className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>Send Response</button>
                              <button className="px-3 py-1.5 rounded-lg text-[11px] text-white/40" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>Edit first</button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </div>
                )}
              </motion.div>
            ))}

            {activeTab === "themes" && (
              <div className="space-y-3">
                <p className="text-[11px] text-white/40">AI-extracted themes from all 410 reviews. Tap a theme to see related reviews.</p>
                {THEMES.map((t, i) => (
                  <motion.div key={t.label} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-3 p-3 rounded-xl glass-interactive cursor-pointer"
                    style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-white/75">{t.label}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px]" style={{ color: t.trend === "up" && t.color === "#ef4444" ? "#ef4444" : t.trend === "up" ? "#10b981" : t.trend === "down" ? "#10b981" : "rgba(255,255,255,0.30)" }}>
                            {t.trend === "up" ? "↑" : t.trend === "down" ? "↓" : "→"}
                          </span>
                          <span className="text-xs font-bold" style={{ color: t.color }}>{t.count}</span>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                        <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${(t.count / 84) * 100}%` }} transition={{ delay: i * 0.07 + 0.2, duration: 0.6 }} style={{ background: t.color }} />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === "sentiment" && (
              <div className="space-y-4">
                {SENTIMENT_STATS.map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                    className="p-4 rounded-2xl" style={{ background: `${s.color}08`, border: `1px solid ${s.color}25` }}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold" style={{ color: s.color }}>{s.label}</span>
                      <div className="text-right">
                        <span className="text-xl font-bold text-white/80">{s.value}%</span>
                        <div className="text-[10px] text-white/30">{s.count}</div>
                      </div>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${s.value}%` }} transition={{ delay: i * 0.1 + 0.3, duration: 0.8 }} style={{ background: s.color }} />
                    </div>
                  </motion.div>
                ))}
                <div className="p-4 rounded-2xl" style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.20)" }}>
                  <div className="text-xs font-semibold text-purple-400 mb-2">✦ AI Summary</div>
                  <p className="text-[11px] text-white/60 leading-relaxed">Sentiment is strong overall at 76% positive — top 15% of comparable stores. The spike in negative reviews this week (up from 6% → 10%) is concentrated on 2 issues: delivery delays and a zipper defect batch in Canvas Backpacks. Addressing these 2 root causes should return sentiment to 80%+ within 30 days.</p>
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
