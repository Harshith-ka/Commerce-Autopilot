"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const PRODUCTS = [
  { id: "1", name: "Premium Leather Wallet", sku: "LW-001", score: 62, price: "₹1,299", stock: 48, issues: ["Weak title", "No FAQ", "Missing schema"] },
  { id: "2", name: "Canvas Backpack Pro", sku: "CB-014", score: 78, price: "₹2,499", stock: 23, issues: ["Short description", "No alt text"] },
  { id: "3", name: "Slim Card Holder", sku: "CH-007", score: 45, price: "₹699", stock: 134, issues: ["No meta desc", "Weak CTA", "No schema", "Missing upsell"] },
  { id: "4", name: "Travel Duffel Bag", sku: "DB-022", score: 88, price: "₹3,999", stock: 12, issues: [] },
  { id: "5", name: "Laptop Sleeve 15\"", sku: "LS-031", score: 55, price: "₹899", stock: 67, issues: ["No size guide", "Missing specs"] },
  { id: "6", name: "Mini Crossbody Bag", sku: "MC-009", score: 71, price: "₹1,799", stock: 31, issues: ["Weak description"] },
];

const GENERATED: Record<string, { title: string; description: string; seo: string; faq: string[] }> = {
  "1": {
    title: "Premium Full-Grain Leather Bifold Wallet for Men — Slim, RFID-Blocked, Handcrafted",
    description: "Crafted from 100% full-grain vegetable-tanned leather, this slim bifold wallet ages beautifully with daily use. Features 6 card slots, 2 currency compartments, and advanced RFID-blocking technology to protect your contactless cards. Hand-stitched with waxed thread for decades of reliable use. Perfect for the modern professional who values quality over quantity.",
    seo: "meta description: Shop the Premium Full-Grain Leather Wallet — slim, RFID-safe, handcrafted. Free shipping over ₹999. 30-day returns.",
    faq: [
      "Is this wallet RFID-blocked? — Yes, all cards are protected from contactless skimming.",
      "How many cards does it hold? — Up to 6 cards comfortably, 8 with slight stretch.",
      "Does the leather improve with age? — Yes, full-grain leather develops a rich patina over time.",
    ],
  },
};

export default function ProductAI() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<string | null>(null);
  const [bulkRunning, setBulkRunning] = useState(false);
  const [bulkProgress, setBulkProgress] = useState(0);

  const scoreColor = (s: number) => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : "#ef4444";

  const generate = (id: string) => {
    setGenerating(true);
    setGenerated(null);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(id);
      addTimelineItem({ id: `pa-${Date.now()}`, action: `Optimised product: ${PRODUCTS.find(p => p.id === id)?.name}`, agent: "Product AI", status: "completed", impact: "SEO score +24pts", timestamp: new Date() });
    }, 2000);
  };

  const runBulk = () => {
    setBulkRunning(true);
    setBulkProgress(0);
    const interval = setInterval(() => {
      setBulkProgress(p => {
        if (p >= 100) { clearInterval(interval); setBulkRunning(false); addMessage({ id: Date.now().toString(), role: "ai", content: "Bulk optimisation complete! All 234 products updated — titles, descriptions, SEO meta tags, FAQ sections, and schema markup. Estimated traffic impact: +18% in 45 days.", timestamp: new Date(), agent: "Product AI" }); return 100; }
        return p + 3;
      });
    }, 80);
  };

  const sel = PRODUCTS.find(p => p.id === selected);
  const gen = selected ? GENERATED[selected] : null;

  return (
    <div className="h-full flex overflow-hidden">
      {/* Product list */}
      <div className="w-72 flex-shrink-0 flex flex-col h-full border-r" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="p-4 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white/80">Products</h2>
            <span className="text-xs text-white/30">234 total</span>
          </div>
          {/* Bulk optimize */}
          <button onClick={runBulk} disabled={bulkRunning}
            className="w-full py-2.5 rounded-xl text-xs font-semibold text-white transition-all disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
            {bulkRunning ? `Optimising... ${bulkProgress}%` : "⚡ Bulk Optimise All"}
          </button>
          {bulkRunning && (
            <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
              <motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg, #7c3aed, #06b6d4)" }} animate={{ width: `${bulkProgress}%` }} transition={{ duration: 0.1 }} />
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {PRODUCTS.map((p) => (
            <button key={p.id} onClick={() => { setSelected(p.id); setGenerated(null); }}
              className="w-full text-left p-3 rounded-xl transition-all"
              style={{ background: selected === p.id ? "rgba(124,58,237,0.12)" : "rgba(255,255,255,0.02)", border: `1px solid ${selected === p.id ? "rgba(124,58,237,0.35)" : "rgba(255,255,255,0.05)"}` }}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-white/75 truncate flex-1">{p.name}</span>
                <span className="text-[10px] font-bold ml-2 flex-shrink-0" style={{ color: scoreColor(p.score) }}>{p.score}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div className="h-full rounded-full" style={{ width: `${p.score}%`, background: scoreColor(p.score) }} />
                </div>
                <span className="text-[10px] text-white/25">{p.sku}</span>
              </div>
              {p.issues.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {p.issues.slice(0, 2).map(i => (
                    <span key={i} className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(239,68,68,0.12)", color: "#f87171" }}>{i}</span>
                  ))}
                  {p.issues.length > 2 && <span className="text-[9px] text-white/25">+{p.issues.length - 2}</span>}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Detail panel */}
      <div className="flex-1 overflow-y-auto p-5">
        {!selected && (
          <div className="h-full flex flex-col items-center justify-center text-center gap-3">
            <div className="text-4xl">📦</div>
            <p className="text-sm text-white/40">Select a product to optimise with AI</p>
            <p className="text-xs text-white/20">AI will generate titles, descriptions, SEO meta, FAQs, and schema markup</p>
          </div>
        )}

        {sel && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-white/90">{sel.name}</h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-white/30">{sel.sku}</span>
                  <span className="text-xs text-white/50">{sel.price}</span>
                  <span className="text-xs text-white/30">Stock: {sel.stock}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-center">
                  <div className="text-2xl font-bold" style={{ color: scoreColor(sel.score) }}>{sel.score}</div>
                  <div className="text-[10px] text-white/25">AI Score</div>
                </div>
              </div>
            </div>

            {/* Issues */}
            {sel.issues.length > 0 && (
              <div className="p-3 rounded-xl space-y-2" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
                <div className="text-xs font-semibold text-red-400">Issues Found</div>
                {sel.issues.map(i => (
                  <div key={i} className="flex items-center gap-2 text-xs text-white/50">
                    <span className="text-red-400">✕</span>{i}
                  </div>
                ))}
              </div>
            )}

            <button onClick={() => generate(sel.id)} disabled={generating}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
              style={{ background: "linear-gradient(135deg, #7c3aed, #06b6d4)" }}>
              {generating ? "✦ AI Generating..." : "✦ Generate AI Optimised Content"}
            </button>

            <AnimatePresence>
              {generating && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="space-y-2">
                  {["Analysing product...", "Writing optimised title...", "Crafting description...", "Building FAQ...", "Generating schema..."].map((step, i) => (
                    <motion.div key={step} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.3 }}
                      className="flex items-center gap-2 text-xs text-white/50">
                      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#7c3aed" }} />
                      {step}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {generated === sel.id && gen && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  {/* Title */}
                  <Section label="Optimised Title" color="#10b981">
                    <p className="text-sm text-white/80 leading-relaxed">{gen.title}</p>
                    <CopyBtn text={gen.title} />
                  </Section>

                  {/* Description */}
                  <Section label="AI Description" color="#06b6d4">
                    <p className="text-xs text-white/65 leading-relaxed">{gen.description}</p>
                    <CopyBtn text={gen.description} />
                  </Section>

                  {/* SEO */}
                  <Section label="SEO Meta" color="#a855f7">
                    <p className="text-xs text-white/65 leading-relaxed font-mono">{gen.seo}</p>
                    <CopyBtn text={gen.seo} />
                  </Section>

                  {/* FAQ */}
                  <Section label="FAQ Schema" color="#f59e0b">
                    <div className="space-y-2">
                      {gen.faq.map((q, i) => (
                        <div key={i} className="text-xs text-white/60 leading-relaxed">
                          <span className="text-yellow-400 font-semibold">Q{i + 1}.</span> {q}
                        </div>
                      ))}
                    </div>
                  </Section>

                  <button className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
                    style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}
                    onClick={() => addMessage({ id: Date.now().toString(), role: "ai", content: `"${sel.name}" has been updated with optimised content. SEO score improved from ${sel.score} → ${Math.min(sel.score + 24, 98)}. Changes will reflect in search in 2–5 days.`, timestamp: new Date(), agent: "Product AI" })}>
                    ✓ Apply to Store
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ label, color, children }: { label: string; color: string; children: React.ReactNode }) {
  return (
    <div className="p-4 rounded-xl space-y-2.5" style={{ background: `${color}08`, border: `1px solid ${color}20` }}>
      <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color }}>{label}</div>
      {children}
    </div>
  );
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="text-[10px] text-white/25 hover:text-white/50 transition-colors mt-1">
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}
