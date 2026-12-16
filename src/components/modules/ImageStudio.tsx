"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const TOOLS = [
  { id: "bg-remove",   label: "Background Remove", icon: "✂️", desc: "Auto-remove backgrounds from product photos", color: "#7c3aed" },
  { id: "lifestyle",   label: "Lifestyle Images",  icon: "🌄", desc: "Generate lifestyle contexts for your product", color: "#06b6d4" },
  { id: "banners",     label: "AI Banners",        icon: "🖼️", desc: "Sale banners, festive creatives, social posts", color: "#f97316" },
  { id: "variations",  label: "Color Variations",  icon: "🎨", desc: "Generate product in different colors/finishes", color: "#a855f7" },
  { id: "video",       label: "Product Video",     icon: "🎬", desc: "Auto-create 15s product showcase reels", color: "#10b981" },
  { id: "social",      label: "Social Creatives",  icon: "📱", desc: "Instagram, WhatsApp, and meta ad creatives", color: "#ec4899" },
];

const BANNER_TEMPLATES = [
  { label: "Flash Sale",    bg: "#1a0a2e", accent: "#7c3aed", text: "⚡ 24H FLASH SALE — Up to 40% Off" },
  { label: "New Arrival",   bg: "#0a1a2e", accent: "#06b6d4", text: "✨ New Collection — Shop Now" },
  { label: "Festive",       bg: "#2e1a0a", accent: "#f97316", text: "🎉 Diwali Special — Exclusive Offers" },
  { label: "Free Shipping", bg: "#0a2e1a", accent: "#10b981", text: "🚚 Free Shipping — Orders over ₹999" },
];

const SAMPLE_PRODUCTS = ["Premium Leather Wallet", "Canvas Backpack Pro", "Slim Card Holder", "Travel Duffel Bag"];
const LIFESTYLE_CONTEXTS = ["Office desk setup", "Travel airport scene", "Outdoor café", "City street style", "Minimalist flat lay", "Beach holiday"];

export default function ImageStudio() {
  const { addMessage, addTimelineItem } = useAppStore();
  const [activeTool, setActiveTool] = useState("bg-remove");
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(SAMPLE_PRODUCTS[0]);
  const [selectedContext, setSelectedContext] = useState(LIFESTYLE_CONTEXTS[0]);
  const [selectedBanner, setSelectedBanner] = useState(0);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const COLORS = ["#8B4513", "#1a1a1a", "#f5f5dc", "#2d4a8a", "#8B0000", "#2d4a2d"];

  const run = (label: string) => {
    setProcessing(true);
    setProcessed(false);
    setTimeout(() => {
      setProcessing(false);
      setProcessed(true);
      addTimelineItem({ id: `img-${Date.now()}`, action: `Image Studio: ${label}`, agent: "Design Agent", status: "completed", impact: "Assets generated", timestamp: new Date() });
      addMessage({ id: Date.now().toString(), role: "ai", content: `Done! ${label} complete. Your assets are ready to download or publish directly to your store. Want me to apply them automatically?`, timestamp: new Date(), agent: "Design Agent" });
    }, 2800);
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* Tool selector */}
      <div className="w-52 flex-shrink-0 border-r p-3 flex flex-col gap-2 overflow-y-auto" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="text-[10px] font-semibold text-white/25 uppercase tracking-wider px-2 mb-1">Tools</div>
        {TOOLS.map(t => (
          <button key={t.id} onClick={() => { setActiveTool(t.id); setProcessed(false); }}
            className="text-left p-3 rounded-xl transition-all"
            style={{ background: activeTool === t.id ? `${t.color}15` : "rgba(255,255,255,0.02)", border: `1px solid ${activeTool === t.id ? `${t.color}40` : "rgba(255,255,255,0.05)"}` }}>
            <div className="text-lg mb-1">{t.icon}</div>
            <div className="text-xs font-semibold text-white/80">{t.label}</div>
            <div className="text-[10px] text-white/35 mt-0.5 leading-snug">{t.desc}</div>
          </button>
        ))}
      </div>

      {/* Work area */}
      <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-5">
        {activeTool === "bg-remove" && (
          <ToolPanel title="Background Removal" color="#7c3aed">
            <div className="grid grid-cols-2 gap-4">
              {/* Input */}
              <div className="space-y-3">
                <div className="text-xs text-white/40">Select product</div>
                <div className="space-y-1.5">
                  {SAMPLE_PRODUCTS.map(p => (
                    <button key={p} onClick={() => setSelectedProduct(p)}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs transition-all"
                      style={{ background: selectedProduct === p ? "rgba(124,58,237,0.15)" : "rgba(255,255,255,0.03)", border: `1px solid ${selectedProduct === p ? "rgba(124,58,237,0.35)" : "rgba(255,255,255,0.05)"}`, color: selectedProduct === p ? "#a78bfa" : "rgba(255,255,255,0.6)" }}>
                      {p}
                    </button>
                  ))}
                </div>
                <div className="border-2 border-dashed rounded-xl p-6 text-center" style={{ borderColor: "rgba(124,58,237,0.25)" }}>
                  <div className="text-3xl mb-2">📁</div>
                  <div className="text-xs text-white/35">Drop image or click to upload</div>
                </div>
              </div>

              {/* Preview */}
              <div className="space-y-3">
                <div className="text-xs text-white/40">Preview</div>
                <div className="aspect-square rounded-xl flex items-center justify-center relative overflow-hidden"
                  style={{ background: processed ? "transparent" : "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  {processed ? (
                    <div className="absolute inset-0 flex items-center justify-center"
                      style={{ backgroundImage: "linear-gradient(45deg, #1a1a2e 25%, #0d0d0d 25%, #0d0d0d 50%, #1a1a2e 50%, #1a1a2e 75%, #0d0d0d 75%)", backgroundSize: "12px 12px" }}>
                      <span className="text-6xl">🧳</span>
                    </div>
                  ) : processing ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      <div className="text-xs text-white/40">Removing background...</div>
                    </div>
                  ) : (
                    <div className="text-center"><div className="text-4xl mb-2">🧳</div><div className="text-xs text-white/25">Original</div></div>
                  )}
                </div>
                <button onClick={() => run("Background removal")} disabled={processing}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 transition-all"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
                  {processing ? "Processing..." : processed ? "✓ Download PNG" : "Remove Background"}
                </button>
              </div>
            </div>
          </ToolPanel>
        )}

        {activeTool === "lifestyle" && (
          <ToolPanel title="Lifestyle Image Generator" color="#06b6d4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-white/40 mb-2">Product</div>
                  <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs text-white outline-none"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                    {SAMPLE_PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <div className="text-xs text-white/40 mb-2">Context / Scene</div>
                  <select value={selectedContext} onChange={e => setSelectedContext(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs text-white outline-none"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                    {LIFESTYLE_CONTEXTS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="aspect-square rounded-xl flex items-center justify-center relative overflow-hidden"
                    style={{ background: `hsl(${i*40},30%,8%)`, border: "1px solid rgba(255,255,255,0.07)" }}>
                    {processed ? (
                      <div className="text-center"><span className="text-3xl">🧳</span><div className="text-[9px] text-white/30 mt-1 px-1">Generated #{i}</div></div>
                    ) : (
                      <div className="text-white/15 text-xs">#{i}</div>
                    )}
                  </div>
                ))}
              </div>
              <button onClick={() => run("Lifestyle image generation")} disabled={processing}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #06b6d4, #0e7490)" }}>
                {processing ? "Generating 6 variants..." : processed ? "✓ Download All" : "Generate Lifestyle Images"}
              </button>
            </div>
          </ToolPanel>
        )}

        {activeTool === "banners" && (
          <ToolPanel title="AI Banner Generator" color="#f97316">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {BANNER_TEMPLATES.map((t, i) => (
                  <button key={i} onClick={() => setSelectedBanner(i)}
                    className="p-4 rounded-xl text-left transition-all"
                    style={{ background: t.bg, border: `2px solid ${selectedBanner === i ? t.accent : "transparent"}` }}>
                    <div className="text-xs font-bold mb-1" style={{ color: t.accent }}>{t.label}</div>
                    <div className="text-[10px] text-white/60 leading-snug">{t.text}</div>
                  </button>
                ))}
              </div>
              <div className="p-5 rounded-xl text-center" style={{ background: BANNER_TEMPLATES[selectedBanner].bg, border: `1px solid ${BANNER_TEMPLATES[selectedBanner].accent}40`, minHeight: 120 }}>
                <div className="text-base font-bold text-white">{BANNER_TEMPLATES[selectedBanner].text}</div>
                <div className="text-xs mt-2" style={{ color: BANNER_TEMPLATES[selectedBanner].accent }}>luxebags.com</div>
                {processed && <div className="text-[10px] text-white/40 mt-2">✓ Banner generated</div>}
              </div>
              <div className="flex gap-2">
                {["1200×628", "1080×1080", "1080×1920", "300×250"].map(size => (
                  <span key={size} className="text-[10px] px-2 py-1 rounded-lg text-white/40" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>{size}</span>
                ))}
              </div>
              <button onClick={() => run("Banner generation")} disabled={processing}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #f97316, #ea580c)" }}>
                {processing ? "Generating all sizes..." : processed ? "✓ Download All Sizes" : "Generate Banners (4 sizes)"}
              </button>
            </div>
          </ToolPanel>
        )}

        {activeTool === "variations" && (
          <ToolPanel title="Color Variations" color="#a855f7">
            <div className="space-y-4">
              <div className="text-xs text-white/40">Select colors to generate</div>
              <div className="flex gap-3 flex-wrap">
                {COLORS.map(c => (
                  <button key={c} onClick={() => setSelectedColors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])}
                    className="w-10 h-10 rounded-xl transition-all hover:scale-110"
                    style={{ background: c, border: `3px solid ${selectedColors.includes(c) ? "white" : "transparent"}` }} />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(processed ? selectedColors.slice(0, 6) : COLORS.slice(0, 3)).map((c, i) => (
                  <div key={i} className="aspect-square rounded-xl flex items-center justify-center"
                    style={{ background: `${c}22`, border: `1px solid ${c}40` }}>
                    <span className="text-3xl">🧳</span>
                  </div>
                ))}
              </div>
              <button onClick={() => run("Color variation generation")} disabled={processing || selectedColors.length === 0}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #a855f7, #7c3aed)" }}>
                {processing ? "Generating..." : `Generate ${selectedColors.length || "Select"} Color Variants`}
              </button>
            </div>
          </ToolPanel>
        )}

        {(activeTool === "video" || activeTool === "social") && (
          <ToolPanel title={activeTool === "video" ? "Product Video Creator" : "Social Creatives"} color={activeTool === "video" ? "#10b981" : "#ec4899"}>
            <div className="space-y-4">
              <div className="aspect-video rounded-xl flex items-center justify-center relative overflow-hidden"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                {processing ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                    <div className="text-xs text-white/40">{activeTool === "video" ? "Rendering 15s video..." : "Generating creatives..."}</div>
                  </div>
                ) : processed ? (
                  <div className="text-center"><div className="text-5xl mb-3">{activeTool === "video" ? "🎬" : "📱"}</div><div className="text-sm text-white/60">Ready to download</div></div>
                ) : (
                  <div className="text-center"><div className="text-5xl mb-3">{activeTool === "video" ? "▶️" : "🎨"}</div><div className="text-xs text-white/35">{activeTool === "video" ? "15s product showcase reel" : "Instagram + WhatsApp + Meta Ad"}</div></div>
                )}
              </div>
              <button onClick={() => run(activeTool === "video" ? "Product video creation" : "Social creative generation")} disabled={processing}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                style={{ background: activeTool === "video" ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #ec4899, #be185d)" }}>
                {processing ? "Processing..." : processed ? "✓ Download" : activeTool === "video" ? "Create Product Video" : "Generate Social Pack"}
              </button>
            </div>
          </ToolPanel>
        )}
      </div>
    </div>
  );
}

function ToolPanel({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-bold mb-4" style={{ color }}>{title}</h2>
      {children}
    </div>
  );
}
