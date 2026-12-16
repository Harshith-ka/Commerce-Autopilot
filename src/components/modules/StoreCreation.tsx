"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const STORE_TYPES = [
  { id: "fashion", label: "Fashion & Apparel", icon: "👗", desc: "Clothing, footwear, accessories" },
  { id: "electronics", label: "Electronics & Tech", icon: "💻", desc: "Gadgets, accessories, components" },
  { id: "beauty", label: "Beauty & Wellness", icon: "💄", desc: "Skincare, cosmetics, health" },
  { id: "food", label: "Food & Organic", icon: "🌿", desc: "FMCG, organic, beverages" },
  { id: "home", label: "Home & Living", icon: "🏠", desc: "Furniture, decor, appliances" },
  { id: "sports", label: "Sports & Fitness", icon: "🏋️", desc: "Equipment, supplements, activewear" },
  { id: "kids", label: "Kids & Toys", icon: "🎠", desc: "Toys, education, clothing" },
  { id: "jewellery", label: "Jewellery & Gifts", icon: "💎", desc: "Rings, necklaces, gift sets" },
];

const PAGES = [
  { id: "home", label: "Homepage", icon: "🏠", status: "generating", time: "~2 min" },
  { id: "products", label: "Products Listing", icon: "📦", status: "waiting", time: "~1 min" },
  { id: "about", label: "About Us", icon: "ℹ️", status: "waiting", time: "~30 sec" },
  { id: "contact", label: "Contact", icon: "📞", status: "waiting", time: "~20 sec" },
  { id: "faq", label: "FAQ", icon: "❓", status: "waiting", time: "~30 sec" },
  { id: "policy", label: "Privacy & Return Policy", icon: "📋", status: "waiting", time: "~1 min" },
];

const COLOR_THEMES = [
  { id: "midnight", label: "Midnight", primary: "#6366f1", secondary: "#0f0f1a" },
  { id: "emerald", label: "Emerald", primary: "#10b981", secondary: "#052e16" },
  { id: "rose", label: "Rose Gold", primary: "#f43f5e", secondary: "#1a0a0e" },
  { id: "amber", label: "Amber", primary: "#f59e0b", secondary: "#1c1202" },
  { id: "sky", label: "Ocean", primary: "#06b6d4", secondary: "#041018" },
  { id: "clean", label: "Clean White", primary: "#111827", secondary: "#f9fafb" },
];

export default function StoreCreation() {
  const { addTimelineItem } = useAppStore();
  const [step, setStep] = useState<"type" | "name" | "theme" | "generating" | "done">("type");
  const [selectedType, setSelectedType] = useState("");
  const [storeName, setStoreName] = useState("");
  const [tagline, setTagline] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("midnight");
  const [genProgress, setGenProgress] = useState(0);
  const [genStep, setGenStep] = useState(0);
  const [pages, setPages] = useState(PAGES);

  const GEN_STEPS = [
    "Crafting brand identity…",
    "Designing homepage layout…",
    "Writing product page templates…",
    "Generating About Us copy…",
    "Creating FAQ from category knowledge…",
    "Setting up navigation & footer…",
    "Publishing your store…",
  ];

  const startGeneration = () => {
    setStep("generating");
    let progress = 0;
    let stepIdx = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 12 + 3;
      if (progress >= 100) { progress = 100; clearInterval(interval); setTimeout(() => setStep("done"), 600); }
      setGenProgress(Math.min(Math.round(progress), 100));
      if (stepIdx < GEN_STEPS.length - 1 && progress > (stepIdx + 1) * (100 / GEN_STEPS.length)) {
        stepIdx++;
        setGenStep(stepIdx);
        setPages(p => p.map((pg, i) => i <= stepIdx - 1 ? { ...pg, status: "done" } : i === stepIdx ? { ...pg, status: "generating" } : pg));
      }
    }, 400);
    addTimelineItem({ id: `store-${Date.now()}`, action: `AI store "${storeName}" created`, agent: "Store AI", status: "completed", impact: "6 pages live", timestamp: new Date() });
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white/90">AI Store Creation</h2>
          <p className="text-xs text-white/35 mt-0.5">Build your complete e-commerce store in minutes with AI</p>
        </div>
        {step !== "type" && step !== "done" && (
          <div className="flex items-center gap-2 text-xs text-white/40">
            {["type", "name", "theme", "generating"].map((s, i) => (
              <div key={s} className="flex items-center gap-1">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold
                  ${["type","name","theme","generating"].indexOf(step) >= i ? "bg-indigo-500 text-white" : "bg-white/10 text-white/30"}`}>
                  {i + 1}
                </div>
                {i < 3 && <div className="w-6 h-px bg-white/10" />}
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1: Store Type */}
        {step === "type" && (
          <motion.div key="type" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="text-sm font-medium text-white/70 mb-4">What kind of store are you building?</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STORE_TYPES.map((t) => (
                <button key={t.id} onClick={() => { setSelectedType(t.id); setStep("name"); }}
                  className="p-4 rounded-2xl text-left transition-all hover:scale-[1.02] active:scale-[0.98] group"
                  style={{ background: selectedType === t.id ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.03)", border: `1px solid ${selectedType === t.id ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.07)"}` }}>
                  <div className="text-2xl mb-2">{t.icon}</div>
                  <div className="text-xs font-semibold text-white/80">{t.label}</div>
                  <div className="text-[10px] text-white/35 mt-0.5">{t.desc}</div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 2: Name & Tagline */}
        {step === "name" && (
          <motion.div key="name" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-lg space-y-5">
            <div className="p-4 rounded-2xl" style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)" }}>
              <p className="text-xs text-indigo-300">
                AI will generate your homepage hero, product listing layout, About Us copy, FAQs, return policy, and footer — all tuned for{" "}
                <strong>{STORE_TYPES.find(t => t.id === selectedType)?.label}</strong>.
              </p>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-medium text-white/50 uppercase tracking-wider">Store Name</label>
              <input value={storeName} onChange={e => setStoreName(e.target.value)}
                placeholder="e.g. OrganicHub, Luxe Bags, TechVault…"
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/25 text-sm outline-none focus:border-indigo-500/50 transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-medium text-white/50 uppercase tracking-wider">Tagline <span className="normal-case text-white/25">(optional)</span></label>
              <input value={tagline} onChange={e => setTagline(e.target.value)}
                placeholder="e.g. Pure from the Himalayas"
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/25 text-sm outline-none focus:border-indigo-500/50 transition-all" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep("type")} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 transition-all" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>Back</button>
              <button onClick={() => setStep("theme")} disabled={!storeName.trim()}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-30 transition-all"
                style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)" }}>Continue →</button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: Theme */}
        {step === "theme" && (
          <motion.div key="theme" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
            <p className="text-sm font-medium text-white/70">Pick a colour theme for <span className="text-white">{storeName}</span></p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {COLOR_THEMES.map((t) => (
                <button key={t.id} onClick={() => setSelectedTheme(t.id)}
                  className="flex flex-col items-center gap-2 p-3 rounded-2xl transition-all"
                  style={{ background: selectedTheme === t.id ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.02)", border: `1px solid ${selectedTheme === t.id ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.06)"}` }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: t.primary }}>
                    <div className="w-4 h-4 rounded-md" style={{ background: "rgba(255,255,255,0.3)" }} />
                  </div>
                  <span className="text-[10px] text-white/60">{t.label}</span>
                </button>
              ))}
            </div>

            {/* Pages that will be generated */}
            <div className="p-4 rounded-2xl space-y-2" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-3">Pages AI will generate</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PAGES.map(pg => (
                  <div key={pg.id} className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <span className="text-sm">{pg.icon}</span>
                    <div>
                      <div className="text-xs font-medium text-white/70">{pg.label}</div>
                      <div className="text-[10px] text-white/30">{pg.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep("name")} className="px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 transition-all" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>Back</button>
              <button onClick={startGeneration}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.01]"
                style={{ background: "linear-gradient(135deg, #6366f1, #06b6d4)" }}>
                ✦ Generate My Store with AI
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: Generating */}
        {step === "generating" && (
          <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-xl mx-auto text-center py-6">
            <div className="relative w-24 h-24 mx-auto">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <motion.circle cx="50" cy="50" r="42" fill="none" stroke="url(#genGrad)" strokeWidth="8"
                  strokeLinecap="round" strokeDasharray="264"
                  animate={{ strokeDashoffset: 264 - (264 * genProgress) / 100 }}
                  transition={{ duration: 0.3 }} />
                <defs>
                  <linearGradient id="genGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-white">{genProgress}%</span>
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{GEN_STEPS[genStep]}</h3>
              <p className="text-xs text-white/40 mt-1">Building <span className="text-white/70">{storeName}</span> — {STORE_TYPES.find(t => t.id === selectedType)?.label}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-left">
              {pages.map(pg => (
                <div key={pg.id} className="flex items-center gap-2 px-3 py-2 rounded-xl transition-all"
                  style={{ background: pg.status === "done" ? "rgba(16,185,129,0.06)" : pg.status === "generating" ? "rgba(99,102,241,0.08)" : "rgba(255,255,255,0.02)", border: `1px solid ${pg.status === "done" ? "rgba(16,185,129,0.2)" : pg.status === "generating" ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.05)"}` }}>
                  <span className="text-sm">{pg.icon}</span>
                  <span className="text-xs text-white/60">{pg.label}</span>
                  {pg.status === "done" && <span className="ml-auto text-[10px] text-emerald-400">✓</span>}
                  {pg.status === "generating" && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 5: Done */}
        {step === "done" && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="space-y-5 max-w-xl mx-auto text-center py-4">
            <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-3xl"
              style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)" }}>✨</div>
            <div>
              <h3 className="text-xl font-bold text-white">{storeName} is live!</h3>
              <p className="text-sm text-white/40 mt-1">6 pages generated • {STORE_TYPES.find(t => t.id === selectedType)?.label} optimised • SEO ready</p>
            </div>
            <div className="p-4 rounded-2xl text-left space-y-2" style={{ background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)" }}>
              {pages.map(pg => (
                <div key={pg.id} className="flex items-center gap-3 text-sm">
                  <span>{pg.icon}</span>
                  <span className="text-white/70">{pg.label}</span>
                  <span className="ml-auto text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded-full" style={{ background: "rgba(16,185,129,0.1)" }}>LIVE</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button className="py-3 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02]"
                style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)" }}>
                Add Products with AI
              </button>
              <button className="py-3 rounded-xl text-sm font-medium text-white/60 transition-all hover:text-white"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                Preview Store
              </button>
            </div>
            <button onClick={() => { setStep("type"); setStoreName(""); setTagline(""); setGenProgress(0); setGenStep(0); setPages(PAGES); }}
              className="text-xs text-white/25 hover:text-white/50 transition-colors">
              Create another store
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
