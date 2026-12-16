"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";
import type { AIRecommendation } from "@/lib/api-client";

const TRENDING_PRODUCTS = [
  { name: "Ashwagandha KSM-66 Extract", category: "Supplements", trend: "+340%", demand: "Very High", margin: "72%", competition: "Medium", score: 94, reason: "Post-pandemic wellness boom; Gen-Z buying shift" },
  { name: "Ceremonial Matcha (ceremonial grade)", category: "Beverages", trend: "+180%", demand: "High", margin: "68%", competition: "Low", score: 89, reason: "Influencer-driven; premium positioning opportunity" },
  { name: "Collagen Peptide Powder", category: "Beauty & Wellness", trend: "+210%", demand: "High", margin: "65%", competition: "Medium", score: 85, reason: "Skincare supplement cross-over trend" },
  { name: "Maca Root Powder", category: "Supplements", trend: "+95%", demand: "Growing", margin: "61%", competition: "Low", score: 78, reason: "Energy & hormone health niche; low saturation" },
];

const RECOMMENDATIONS = [
  {
    id: "r1", type: "pricing", priority: "high", icon: "💰",
    title: "Raise Matcha Powder price by ₹200",
    detail: "Competitor analysis shows OrganicHub is priced 18% below market median. Demand elasticity score: 0.3 (inelastic). No volume drop expected.",
    impact: "+₹22,400/month",
    confidence: 91,
    action: "Apply Price",
  },
  {
    id: "r2", type: "product", priority: "high", icon: "📦",
    title: "Add Ashwagandha to your catalog",
    detail: "3,800 monthly searches from your existing customer demographic. 0 direct competitors on Flipkart. Estimated sell-through: 85% in first 30 days.",
    impact: "+₹38,000/month est.",
    confidence: 86,
    action: "Research Product",
  },
  {
    id: "r3", type: "marketing", priority: "medium", icon: "📢",
    title: "Run 72-hour flash sale on slow movers",
    detail: "Tulsi Tea (12 units) and Moringa Capsules (8 units) have been stagnant for 45+ days. A 25% flash sale clears inventory + generates ₹12K minimum.",
    impact: "Clear ₹18,000 dead stock",
    confidence: 82,
    action: "Launch Sale",
  },
  {
    id: "r4", type: "customer", priority: "medium", icon: "👥",
    title: "Reactivate 48 lapsed customers",
    detail: "48 customers bought once 60–90 days ago and haven't returned. Personalised re-engagement with a 15% code converts at ~28% historically.",
    impact: "+₹14,200 recovery",
    confidence: 79,
    action: "Send Campaign",
  },
  {
    id: "r5", type: "seo", priority: "low", icon: "🔍",
    title: "Optimise for 'organic tea India' keyword",
    detail: "1,200 monthly searches; OrganicHub ranks #18. Competitor #1 uses FAQ schema. Adding 3 FAQ blocks to product pages projects rank #4–#7 in 45 days.",
    impact: "+400 organic visits/mo",
    confidence: 74,
    action: "Optimise Now",
  },
];

const MARKET_INSIGHTS = [
  { label: "Wellness supplement market", growth: "+28% YoY", opportunity: "High" },
  { label: "D2C organic food (India)", growth: "+34% YoY", opportunity: "Very High" },
  { label: "Herbal beverages", growth: "+19% YoY", opportunity: "Medium" },
  { label: "Ayurvedic skincare", growth: "+41% YoY", opportunity: "Very High" },
];

const CHAT_RESPONSES: Record<string, string> = {
  "what should i sell": "Based on your store category and customer data, I recommend adding Ashwagandha KSM-66 and Collagen Peptide Powder. Both have >65% margins and very low competition in your price band. Want me to draft product listings for them?",
  "pricing": "Your average product margin is 58% — healthy, but below your category's top performers at 72%. Raising Matcha and Tulsi Tea prices by ₹150–₹200 would push you to 66% margin with negligible volume impact. Shall I run a full pricing audit?",
  "trend": "The biggest trend in your niche right now is adaptogenic supplements (Ashwagandha, Rhodiola, Maca). Searches grew 340% in 6 months. You're perfectly positioned to capture this with your existing brand trust. Want a 30-day product launch plan?",
  "festival": "Diwali is 3 weeks away. I recommend: 1) Gift hamper bundle (Matcha + Tulsi + Moringa) at ₹1,499, 2) Early-bird 20% flash sale to existing customers, 3) Meta gift-guide ads. Projected festive revenue uplift: ₹45,000–₹72,000.",
  "default": "Great question. Based on your store performance data and current market signals, here's my analysis: your store is in a strong growth phase with 18.4% week-on-week revenue growth. The highest-impact action right now is expanding your supplement catalog — there's a clear demand gap your brand can fill. Want a detailed action plan?",
};

type Priority = "high" | "medium" | "low";
const priorityMeta: Record<Priority, { label: string; color: string }> = {
  high: { label: "High Impact", color: "#ef4444" },
  medium: { label: "Medium", color: "#f59e0b" },
  low: { label: "Low", color: "#6b7280" },
};

export default function AIBusinessAdvisor() {
  const { addMessage, connectedStore } = useAppStore();
  const [activeTab, setActiveTab] = useState<"advice" | "trends" | "chat">("advice");
  const [question, setQuestion] = useState("");
  const [chatLog, setChatLog] = useState<{ q: string; a: string }[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [apiRecs, setApiRecs] = useState<AIRecommendation[] | null>(null);
  const [loadingRecs, setLoadingRecs] = useState(false);

  // Fetch real recommendations from API
  useEffect(() => {
    const storeId = typeof window !== "undefined" ? localStorage.getItem("storeId") : null;
    if (!storeId) return;
    setLoadingRecs(true);
    fetch(`/api/ai/advisor?storeId=${storeId}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setApiRecs(data); })
      .finally(() => setLoadingRecs(false));
  }, []);

  const displayRecs = (apiRecs ?? RECOMMENDATIONS).map(r => ({
    ...r,
    priority: r.priority as "high" | "medium" | "low",
    action: (r as { action?: string }).action ?? "Apply",
  }));

  const askAdvisor = async () => {
    if (!question.trim()) return;
    const q = question;
    setQuestion("");
    setIsThinking(true);
    try {
      const storeId = typeof window !== "undefined" ? localStorage.getItem("storeId") : null;
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId,
          messages: [
            ...chatLog.flatMap(entry => [
              { role: "user" as const, content: entry.q },
              { role: "assistant" as const, content: entry.a },
            ]),
            { role: "user" as const, content: q },
          ],
        }),
      });
      if (!res.ok || !res.body) throw new Error("API error");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      setChatLog(prev => [...prev, { q, a: "" }]);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setChatLog(prev => { const next = [...prev]; next[next.length - 1] = { q, a: answer }; return next; });
      }
    } catch {
      const key = Object.keys(CHAT_RESPONSES).find(k => q.toLowerCase().includes(k)) ?? "default";
      setChatLog(prev => [...prev, { q, a: CHAT_RESPONSES[key] }]);
    } finally {
      setIsThinking(false);
    }
  };

  const apply = (id: string, title: string) => {
    setApplied(prev => new Set(prev).add(id));
    addMessage({ id: `adv-${Date.now()}`, role: "ai", content: `✦ Business Advisor: "${title}" — applied and executing now.`, timestamp: new Date(), agent: "Business Advisor" });
  };

  const QUICK_QUESTIONS = ["What should I sell next?", "How can I improve margins?", "What trends should I catch?", "Festive season strategy?"];

  return (
    <div className="h-full flex flex-col overflow-hidden p-5 space-y-4">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-base font-bold text-white/90">AI Business Advisor</h2>
          <p className="text-xs text-white/35 mt-0.5">Strategic intelligence for day-to-day e-commerce decisions</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-[11px] text-indigo-300 font-medium">Advisor AI Active</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 flex-shrink-0 p-1 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
        {([["advice", "AI Recommendations"], ["trends", "Market Trends"], ["chat", "Ask Advisor"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{ background: activeTab === id ? "rgba(99,102,241,0.18)" : "transparent", color: activeTab === id ? "#a5b4fc" : "rgba(255,255,255,0.35)", border: activeTab === id ? "1px solid rgba(99,102,241,0.3)" : "1px solid transparent" }}>
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4">
        <AnimatePresence mode="wait">

          {/* TAB 1: Recommendations */}
          {activeTab === "advice" && (
            <motion.div key="advice" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              {loadingRecs && <div className="text-center text-xs text-white/40 py-6">Loading AI recommendations…</div>}
              {displayRecs.map((rec, i) => {
                const pm = priorityMeta[rec.priority as Priority];
                const isApplied = applied.has(rec.id);
                return (
                  <motion.div key={rec.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="p-4 rounded-2xl transition-all"
                    style={{ background: isApplied ? "rgba(16,185,129,0.05)" : "rgba(255,255,255,0.02)", border: `1px solid ${isApplied ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.06)"}` }}>
                    <div className="flex items-start gap-3">
                      <div className="text-xl flex-shrink-0 mt-0.5">{rec.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-white/90">{rec.title}</span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: `${pm.color}15`, color: pm.color }}>{pm.label}</span>
                          <span className="text-[9px] font-medium text-white/30">{rec.confidence}% confidence</span>
                        </div>
                        <p className="text-xs text-white/45 mt-1 leading-relaxed">{rec.detail}</p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-sm font-bold text-emerald-400">{rec.impact}</span>
                          <button onClick={() => !isApplied && apply(rec.id, rec.title)}
                            className="px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
                            style={{
                              background: isApplied ? "rgba(16,185,129,0.12)" : "rgba(99,102,241,0.12)",
                              color: isApplied ? "#34d399" : "#818cf8",
                              border: isApplied ? "1px solid rgba(16,185,129,0.2)" : "1px solid rgba(99,102,241,0.25)",
                            }}>
                            {isApplied ? "✓ Applied" : `✦ ${rec.action}`}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {/* TAB 2: Market Trends */}
          {activeTab === "trends" && (
            <motion.div key="trends" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
              {/* Market segments */}
              <div className="grid grid-cols-2 gap-3">
                {MARKET_INSIGHTS.map(m => (
                  <div key={m.label} className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <p className="text-xs font-semibold text-white/70">{m.label}</p>
                    <p className="text-xl font-bold text-emerald-400 mt-1">{m.growth}</p>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full mt-2 inline-block" style={{ background: m.opportunity === "Very High" ? "rgba(16,185,129,0.12)" : "rgba(245,158,11,0.12)", color: m.opportunity === "Very High" ? "#34d399" : "#fbbf24" }}>
                      {m.opportunity} opportunity
                    </span>
                  </div>
                ))}
              </div>

              {/* Product opportunities */}
              <div>
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Top Product Opportunities for Your Store</p>
                <div className="space-y-3">
                  {TRENDING_PRODUCTS.map((p, i) => (
                    <motion.div key={p.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                      className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-white/85">{p.name}</span>
                            <span className="text-[10px] text-white/35">{p.category}</span>
                          </div>
                          <p className="text-[11px] text-white/40 mt-1">{p.reason}</p>
                          <div className="flex gap-3 mt-2 text-[10px]">
                            <span className="text-emerald-400 font-semibold">↑{p.trend} demand</span>
                            <span className="text-white/40">{p.margin} margin</span>
                            <span className="text-white/40">{p.competition} competition</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold" style={{ background: `rgba(99,102,241,${p.score / 400})`, color: p.score > 85 ? "#a5b4fc" : p.score > 75 ? "#fbbf24" : "#9ca3af" }}>
                            {p.score}
                          </div>
                          <span className="text-[9px] text-white/30">AI Score</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: Ask Advisor */}
          {activeTab === "chat" && (
            <motion.div key="chat" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              {chatLog.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">🧠</div>
                  <p className="text-sm text-white/50">Ask me anything about your business</p>
                  <p className="text-xs text-white/25 mt-1">Pricing, products, trends, strategy, growth…</p>
                </div>
              )}
              <div className="space-y-4">
                {chatLog.map((item, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-end">
                      <div className="px-4 py-2.5 rounded-2xl text-sm text-white max-w-[80%]" style={{ background: "linear-gradient(135deg,#6366f1,#4f46e5)", borderRadius: "18px 4px 18px 18px" }}>{item.q}</div>
                    </div>
                    <div className="flex gap-2">
                      <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-sm mt-0.5" style={{ background: "rgba(99,102,241,0.15)" }}>🧠</div>
                      <div className="px-4 py-3 rounded-2xl text-sm text-white/75 leading-relaxed max-w-[85%]" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "4px 18px 18px 18px" }}>
                        <div className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider mb-1">Business Advisor</div>
                        {item.a}
                      </div>
                    </div>
                  </div>
                ))}
                {isThinking && (
                  <div className="flex gap-2">
                    <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-sm" style={{ background: "rgba(99,102,241,0.15)" }}>🧠</div>
                    <div className="px-4 py-3 rounded-2xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "4px 18px 18px 18px" }}>
                      <div className="flex gap-1">{[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick questions */}
              {chatLog.length === 0 && (
                <div className="flex flex-wrap gap-2">
                  {QUICK_QUESTIONS.map(q => (
                    <button key={q} onClick={() => { setQuestion(q); }}
                      className="px-3 py-2 rounded-xl text-xs text-white/50 hover:text-white/80 transition-all"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Chat input (only on chat tab) */}
      {activeTab === "chat" && (
        <div className="flex-shrink-0 flex gap-2 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <input value={question} onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askAdvisor(); } }}
            placeholder="Ask about products, pricing, strategy, trends…"
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.07] text-sm text-white/70 placeholder-white/20 outline-none" />
          <button onClick={askAdvisor} disabled={!question.trim() || isThinking}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-30 transition-all hover:scale-[1.02]"
            style={{ background: "linear-gradient(135deg,#6366f1,#4f46e5)" }}>Ask</button>
        </div>
      )}
    </div>
  );
}
