"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const DRAFTS = [
  { id: "1", title: "10 Best Leather Wallets for Men in India (2024)", type: "Buying Guide", words: 2840, seoScore: 91, status: "ready", kw: "best leather wallet india" },
  { id: "2", title: "Canvas Backpack vs Leather Backpack: Which is Better?", type: "Comparison", words: 1960, seoScore: 84, status: "ready", kw: "canvas vs leather backpack" },
  { id: "3", title: "How to Care for Your Leather Goods: Ultimate Guide", type: "How-To", words: 1540, seoScore: 77, status: "generating", kw: "leather care guide" },
  { id: "4", title: "Top 5 Gifts for Frequent Travellers Under ₹5,000", type: "Listicle", words: 0, seoScore: 0, status: "queued", kw: "travel gifts india" },
];

const IDEAS = [
  { title: "Monsoon Travel Bag Guide 2024", kw: "monsoon travel accessories", vol: "8,200/mo", type: "Seasonal" },
  { title: "Best Minimalist Wallets for Students", kw: "minimalist wallet student", vol: "5,600/mo", type: "Audience" },
  { title: "RFID Wallet: Do You Really Need One?", kw: "rfid wallet necessary", vol: "12,400/mo", type: "FAQ" },
  { title: "Leather vs Vegan Leather: 2024 Comparison", kw: "leather vs vegan leather", vol: "18,000/mo", type: "Comparison" },
];

export default function BlogAI() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [publishing, setPublishing] = useState<string | null>(null);
  const [published, setPublished] = useState<Set<string>>(new Set());
  const [generating, setGenerating] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"drafts" | "ideas">("drafts");

  const publish = (id: string, title: string) => {
    setPublishing(id);
    setTimeout(() => {
      setPublishing(null);
      setPublished(prev => new Set([...prev, id]));
      addTimelineItem({ id: `blog-${Date.now()}`, action: `Published: "${title}"`, agent: "Blog Agent", status: "completed", impact: "SEO traffic boost est.", timestamp: new Date() });
      addMessage({ id: Date.now().toString(), role: "ai", content: `"${title}" is now live on your blog. I've added internal links to 4 product pages, schema markup, and submitted the URL to Google Search Console. Expect traffic in 7–14 days.`, timestamp: new Date(), agent: "Blog Agent" });
    }, 2000);
  };

  const generate = (title: string) => {
    setGenerating(title);
    setTimeout(() => {
      setGenerating(null);
      addMessage({ id: Date.now().toString(), role: "ai", content: `Article drafted: "${title}" — 1,840 words, SEO score 88, with FAQ schema and 3 internal product links. Ready for your review.`, timestamp: new Date(), agent: "Blog Agent" });
    }, 3000);
  };

  const statusColor = (s: string) => s === "ready" ? "#10b981" : s === "generating" ? "#f59e0b" : "#6b7280";
  const statusLabel = (s: string) => s === "ready" ? "Ready" : s === "generating" ? "Generating" : "Queued";

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">Blog AI</h2>
          <p className="text-xs text-white/35 mt-0.5">AI-written SEO content · auto-published · internal linking</p>
        </div>
        <button onClick={() => generate("New Article")}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #f97316, #ea580c)" }}>
          ✦ Generate Article
        </button>
      </div>

      <div className="flex gap-1 glass rounded-xl p-1">
        {(["drafts", "ideas"] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className="flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
            style={{ background: activeTab === t ? "rgba(249,115,22,0.15)" : "transparent", color: activeTab === t ? "#f97316" : "rgba(255,255,255,0.35)", border: activeTab === t ? "1px solid rgba(249,115,22,0.3)" : "1px solid transparent" }}>
            {t === "drafts" ? `Drafts (${DRAFTS.length})` : `Ideas (${IDEAS.length})`}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
            {activeTab === "drafts" && DRAFTS.map((d, i) => {
              const isPub = published.has(d.id);
              return (
                <motion.div key={d.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="p-4 rounded-xl" style={{ background: isPub ? "rgba(16,185,129,0.05)" : "rgba(255,255,255,0.03)", border: `1px solid ${isPub ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.06)"}` }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(249,115,22,0.15)", color: "#f97316" }}>{d.type}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: `${statusColor(d.status)}15`, color: statusColor(d.status) }}>{statusLabel(d.status)}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-white/80 leading-snug">{d.title}</h3>
                      <div className="flex items-center gap-3 mt-2">
                        {d.words > 0 && <span className="text-[10px] text-white/30">{d.words.toLocaleString()} words</span>}
                        {d.seoScore > 0 && <span className="text-[10px] font-medium" style={{ color: d.seoScore >= 85 ? "#10b981" : "#f59e0b" }}>SEO {d.seoScore}/100</span>}
                        <span className="text-[10px] text-white/25 font-mono">{d.kw}</span>
                      </div>
                    </div>
                    {d.status === "ready" && !isPub && (
                      <button onClick={() => publish(d.id, d.title)} disabled={publishing === d.id}
                        className="flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold text-white transition-all"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
                        {publishing === d.id ? "Publishing..." : "Publish"}
                      </button>
                    )}
                    {isPub && <span className="text-xs text-green-400 flex-shrink-0">✓ Live</span>}
                  </div>
                </motion.div>
              );
            })}

            {activeTab === "ideas" && IDEAS.map((idea, i) => (
              <motion.div key={idea.title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="flex items-center gap-3 p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(249,115,22,0.12)", color: "#f97316" }}>{idea.type}</span>
                    <span className="text-[10px] text-white/30 font-mono">{idea.kw}</span>
                  </div>
                  <p className="text-xs font-medium text-white/75">{idea.title}</p>
                  <p className="text-[10px] text-green-400 mt-0.5">{idea.vol} search volume</p>
                </div>
                <button onClick={() => generate(idea.title)} disabled={generating === idea.title}
                  className="flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold text-white transition-all"
                  style={{ background: generating === idea.title ? "rgba(249,115,22,0.2)" : "rgba(249,115,22,0.3)", border: "1px solid rgba(249,115,22,0.4)", color: "#f97316" }}>
                  {generating === idea.title ? "Writing..." : "Generate"}
                </button>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
