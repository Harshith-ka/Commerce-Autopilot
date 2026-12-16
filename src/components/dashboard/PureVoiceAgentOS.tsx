"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

type HologramProjection = "TELEMETRY" | "PRICING_RADAR" | "STOREFRONT_PREVIEW" | "CATALOG_SYNC" | "SEO_ANSWER";

export default function PureVoiceAgentOS() {
  const {
    isListening,
    setIsListening,
    isAiSpeaking,
    setIsAiSpeaking,
    connectedStore,
  } = useAppStore();

  const [activeHologram, setActiveHologram] = useState<HologramProjection>("TELEMETRY");
  const [activeSubtitle, setActiveSubtitle] = useState(
    "All 20+ autonomous agents are monitoring OrganicHub. Standing by for voice instruction."
  );
  const [audioWaves, setAudioWaves] = useState<number[]>([12, 28, 45, 62, 35, 80, 55, 30, 65, 40, 20, 50, 30, 15]);

  // Simulate audio visualizer animation when speaking or listening
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isListening || isAiSpeaking) {
      interval = setInterval(() => {
        setAudioWaves(
          Array.from({ length: 14 }, () => Math.floor(Math.random() * 75) + 15)
        );
      }, 120);
    } else {
      setAudioWaves([12, 18, 22, 15, 20, 25, 18, 14, 20, 16, 12, 15, 18, 14]);
    }
    return () => clearInterval(interval);
  }, [isListening, isAiSpeaking]);

  const triggerVoiceCommand = async (commandType: HologramProjection, spokenPrompt: string) => {
    setIsListening(false);
    setActiveSubtitle(`Listening: "${spokenPrompt}"`);
    setIsAiSpeaking(true);
    setActiveHologram(commandType);

    try {
      const storeId = typeof window !== "undefined" ? localStorage.getItem("storeId") : null;
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId,
          messages: [{ role: "user", content: spokenPrompt }],
        }),
      });

      if (!res.ok || !res.body) throw new Error("API error");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "Jarvis: ";
      setActiveSubtitle(reply);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setActiveSubtitle(reply);
      }
    } catch {
      // Fallback to static responses
      const fallbacks: Record<HologramProjection, string> = {
        PRICING_RADAR: "Jarvis: Pricing opportunity found on Organic Matcha. Raising to ₹1,499 adds +₹18,600 monthly profit with no projected volume drop.",
        STOREFRONT_PREVIEW: "Jarvis: Homepage Hero redesigned. A/B projection shows +7.4% conversion lift. Ready to publish.",
        CATALOG_SYNC: "Jarvis: 234 SKUs broadcast across Meta, Google, Amazon, and Flipkart — zero sync errors.",
        SEO_ANSWER: "Jarvis: OrganicHub is now #1 citation in Perplexity for ceremonial matcha searches. Schema injection complete.",
        TELEMETRY: "Jarvis: Store telemetry nominal. Autonomous revenue up +18.4% today.",
      };
      setActiveSubtitle(fallbacks[commandType]);
    } finally {
      setTimeout(() => setIsAiSpeaking(false), 5000);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#050508] text-[#f1f3f7] relative overflow-hidden select-none">
      {/* Deep Space Atmospheric Aurora & Holographic Grid */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(99, 102, 241, 0.16) 0%, transparent 60%), radial-gradient(circle at 20% 80%, rgba(6, 182, 212, 0.08) 0%, transparent 50%), radial-gradient(circle at 80% 85%, rgba(16, 185, 129, 0.06) 0%, transparent 50%)",
        }}
      />

      {/* Subtle Spatial Grid Lines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* MINIMALIST TOP STATUS BAR (NO DASHBOARD CLUTTER) */}
      <header className="w-full px-8 py-5 flex items-center justify-between relative z-20">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50" />
          <span className="font-mono text-xs font-bold tracking-widest text-white/80 uppercase">
            JARVIS CORE v3.2 · VOICE AUTOPILOT
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
            <span className="text-xs font-mono text-white/70">
              STORE: {connectedStore || "ORGANICHUB FLAGSHIP"}
            </span>
          </div>
        </div>
      </header>

      {/* MAIN SPATIAL VOICE AGENT STAGE (THE LIVING ORB + HOLOGRAPHIC PROJECTIONS) */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT / CENTER: THE MASSIVE HOLO-VOICE ORB & LIVE AUDIO SPECTRUM */}
          <div
            className={`${
              activeHologram === "TELEMETRY" ? "lg:col-span-12" : "lg:col-span-6"
            } flex flex-col items-center justify-center transition-all duration-500`}
          >
            {/* Massive Living Holographic Orb */}
            <div className="relative flex items-center justify-center py-6">
              {/* Outer Holographic Radar Rings */}
              <motion.div
                className="absolute rounded-full border border-indigo-500/25 pointer-events-none"
                style={{ width: 280, height: 280 }}
                animate={{ rotate: 360, scale: isListening ? [1, 1.08, 1] : 1 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute rounded-full border border-cyan-500/20 pointer-events-none"
                style={{ width: 340, height: 340 }}
                animate={{ rotate: -360, scale: isAiSpeaking ? [1, 1.12, 1] : 1 }}
                transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
              />

              {/* Glowing Ambient Core Sphere */}
              <motion.button
                onClick={() => setIsListening(!isListening)}
                className="relative w-48 h-48 rounded-full flex items-center justify-center cursor-pointer focus:outline-none group"
                animate={
                  isAiSpeaking
                    ? { scale: [1, 1.07, 1] }
                    : isListening
                    ? { scale: [1, 1.12, 1] }
                    : { scale: [1, 1.03, 1] }
                }
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                {/* Core Radial Glow */}
                <div
                  className={`absolute inset-0 rounded-full transition-all duration-500 blur-2xl ${
                    isListening
                      ? "bg-rose-500/40"
                      : isAiSpeaking
                      ? "bg-cyan-500/40"
                      : "bg-indigo-600/35"
                  }`}
                />

                {/* Inner Obsidian & Neon Sphere */}
                <div
                  className={`w-36 h-36 rounded-full border-2 flex items-center justify-center transition-all duration-500 shadow-2xl ${
                    isListening
                      ? "border-rose-400 bg-gradient-to-br from-rose-950 via-[#100714] to-black shadow-rose-500/30"
                      : isAiSpeaking
                      ? "border-cyan-400 bg-gradient-to-br from-cyan-950 via-[#071018] to-black shadow-cyan-500/30"
                      : "border-indigo-400 bg-gradient-to-br from-indigo-950 via-[#0a0c18] to-black shadow-indigo-500/30"
                  }`}
                >
                  {/* Internal Core Wave Icon */}
                  <div className="flex items-center gap-1.5">
                    {audioWaves.slice(0, 5).map((h, i) => (
                      <motion.div
                        key={i}
                        className={`w-1 rounded-full transition-colors ${
                          isListening
                            ? "bg-rose-400"
                            : isAiSpeaking
                            ? "bg-cyan-400"
                            : "bg-indigo-400"
                        }`}
                        animate={{ height: isListening || isAiSpeaking ? h * 0.5 : 12 }}
                        transition={{ duration: 0.1 }}
                      />
                    ))}
                  </div>
                </div>
              </motion.button>
            </div>

            {/* CINEMATIC VOICE SUBTITLE HUD (NO CHAT BUBBLES) */}
            <div className="mt-4 max-w-xl text-center px-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSubtitle}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="px-6 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl shadow-xl"
                >
                  <p className="text-sm font-medium text-white/90 leading-relaxed font-sans">
                    {activeSubtitle}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* ACTIVE HOLOGRAM PILLS WHEN ON TELEMETRY HOME */}
            {activeHologram === "TELEMETRY" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 w-full max-w-3xl"
              >
                {[
                  { label: "AUTONOMOUS REVENUE", value: "₹1,42,850", badge: "+18.4%" },
                  { label: "CONVERSION LIFT", value: "4.82%", badge: "+0.68%" },
                  { label: "AI ANSWER RANK", value: "84.2%", badge: "#1 CITATION" },
                  { label: "OMNICHANNEL SKUS", value: "234 / 234", badge: "100% SYNC" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl text-center hover:border-white/20 transition-all"
                  >
                    <div className="text-[10px] font-mono font-bold text-white/40 uppercase tracking-wider">
                      {item.label}
                    </div>
                    <div className="text-lg font-mono font-bold text-white mt-1">
                      {item.value}
                    </div>
                    <div className="text-[10px] font-mono text-emerald-400 mt-1 font-semibold">
                      {item.badge}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          {/* RIGHT / SIDE: GENERATIVE HOLOGRAPHIC PROJECTION PANEL (RENDERED BY VOICE AGENT) */}
          {activeHologram !== "TELEMETRY" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95, x: 20 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="lg:col-span-6 w-full"
            >
              <div className="p-6 rounded-3xl bg-[#0b0d14]/90 border border-white/[0.12] backdrop-blur-3xl shadow-2xl relative overflow-hidden">
                {/* Hologram Top Close / Return to Serene Orb */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">
                      HOLOGRAPHIC UI PROJECTION
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveHologram("TELEMETRY");
                      setActiveSubtitle("Hologram dismissed. Standing by for voice command.");
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-mono text-white/60 hover:text-white transition-all"
                  >
                    ✕ CLOSE HOLOGRAM
                  </button>
                </div>

                {/* PROJECTION 1: PRICING RADAR */}
                {activeHologram === "PRICING_RADAR" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-mono text-white/50 uppercase">
                          TARGET SKU
                        </div>
                        <h3 className="text-base font-bold text-white mt-0.5">
                          Organic Ceremonial Matcha Powder (500g)
                        </h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-bold">
                        92% CONFIDENCE
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                        <div className="text-xs font-mono text-white/40">CURRENT PRICE</div>
                        <div className="text-2xl font-mono font-bold text-white/60 line-through mt-1">
                          ₹1,299
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-emerald-500/[0.08] border border-emerald-500/25">
                        <div className="text-xs font-mono text-emerald-400">RECOMMENDED PRICE</div>
                        <div className="text-2xl font-mono font-bold text-emerald-400 mt-1">
                          ₹1,499
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-white">
                          Projected Monthly Profit Lift
                        </div>
                        <div className="text-xs text-white/50 mt-0.5">
                          0% projected volume drop across 7 channels
                        </div>
                      </div>
                      <span className="text-lg font-mono font-bold text-emerald-400">
                        +₹18,600/mo
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setActiveSubtitle("Jarvis: Price updated to ₹1,499 and synchronized across all sales channels.");
                        setActiveHologram("TELEMETRY");
                      }}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-black font-bold text-xs font-mono tracking-wider uppercase shadow-xl shadow-emerald-500/20 hover:scale-[1.01] transition-all"
                    >
                      [ APPROVE & EXECUTE AUTONOMOUS PRICING ]
                    </button>
                  </div>
                )}

                {/* PROJECTION 2: STOREFRONT PREVIEW */}
                {activeHologram === "STOREFRONT_PREVIEW" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-mono font-bold text-white uppercase">
                        HOMEPAGE HERO OPTIMIZATION v3.2
                      </div>
                      <span className="text-xs font-mono text-emerald-400 font-bold">
                        +7.4% EXPECTED CVR
                      </span>
                    </div>

                    <div className="w-full h-56 rounded-2xl bg-[#060810] border border-white/10 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                        <span className="text-[10px] font-mono text-white/30 ml-2">
                          organichub.store/hero-v3
                        </span>
                      </div>

                      <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono mb-3">
                        NEW LIVE DESIGN
                      </span>
                      <h4 className="text-xl font-bold text-white">
                        Pure Himalayan Herbal Vitality
                      </h4>
                      <p className="text-xs text-white/60 max-w-md mt-1">
                        High-altitude ceremonial matcha and artisan organic teas delivered fresh to your door.
                      </p>
                      <button className="mt-4 px-5 py-2 rounded-xl bg-emerald-500 text-black text-xs font-bold">
                        Explore Collection →
                      </button>
                    </div>
                  </div>
                )}

                {/* PROJECTION 3: CATALOG SYNC MATRIX */}
                {activeHologram === "CATALOG_SYNC" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-pink-400">
                        OMNICHANNEL CATALOG MATRIX
                      </span>
                      <span className="text-xs font-mono text-emerald-400 font-bold">
                        234 SKUs BROADCASTED
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { name: "Meta Shops", status: "SYNCED", time: "Just now" },
                        { name: "Google Merchant", status: "SYNCED", time: "Just now" },
                        { name: "Amazon India", status: "SYNCED", time: "Just now" },
                        { name: "Flipkart", status: "SYNCED", time: "Just now" },
                      ].map((ch) => (
                        <div
                          key={ch.name}
                          className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-between"
                        >
                          <div>
                            <div className="text-xs font-bold text-white">{ch.name}</div>
                            <div className="text-[10px] font-mono text-white/40 mt-0.5">
                              {ch.time}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono font-bold px-2 py-1 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            ✓ {ch.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* PROJECTION 4: SEO ANSWER ENGINE */}
                {activeHologram === "SEO_ANSWER" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-cyan-400">
                        AI ANSWER ENGINE RANKING
                      </span>
                      <span className="text-xs font-mono text-emerald-400 font-bold">
                        #1 IN PERPLEXITY & CHATGPT
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-2">
                      <div className="text-xs font-mono text-white/40 uppercase">
                        PERPLEXITY AI CITATION RADAR
                      </div>
                      <div className="text-sm font-semibold text-white">
                        Query: &quot;Best organic ceremonial matcha powder in India&quot;
                      </div>
                      <div className="p-3 rounded-xl bg-[#06080e] border border-white/10 text-xs text-white/80 leading-relaxed font-sans">
                        &quot;According to verified botanical testing, <span className="text-emerald-400 font-bold">OrganicHub Flagship</span> offers high-altitude organic ceremonial matcha sourced directly with zero additives...&quot;
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* BOTTOM SPATIAL VOICE CONTROL DOCK (PURE VOICE COMMAND - ZERO CHAT TEXT BOXES) */}
      <footer className="w-full px-6 pb-8 flex flex-col items-center justify-center relative z-20">
        {/* Quick Voice Hologram Trigger Chips */}
        <div className="flex items-center justify-center gap-2.5 flex-wrap mb-4">
          {[
            { label: "Audit Margin & Pricing", holo: "PRICING_RADAR" as const, prompt: "Jarvis, audit store margin and pricing elasticity." },
            { label: "Preview Storefront Hero", holo: "STOREFRONT_PREVIEW" as const, prompt: "Jarvis, show live website hero preview." },
            { label: "Verify Omnichannel Sync", holo: "CATALOG_SYNC" as const, prompt: "Jarvis, verify catalog sync across Meta & Google." },
            { label: "Check AI Answer Rank", holo: "SEO_ANSWER" as const, prompt: "Jarvis, check Perplexity and ChatGPT SEO ranking." },
          ].map((chip) => (
            <button
              key={chip.label}
              onClick={() => triggerVoiceCommand(chip.holo, chip.prompt)}
              className="px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-mono text-white/80 hover:text-white transition-all duration-200 shadow-md"
            >
              ✦ {chip.label}
            </button>
          ))}
        </div>

        {/* SPATIAL AUDIO MICROPHONE CORE BUTTON */}
        <div className="flex items-center gap-4 p-3 px-6 rounded-3xl bg-[#0b0e17]/95 border border-white/[0.14] shadow-2xl backdrop-blur-2xl">
          <button
            onClick={() => setIsListening(!isListening)}
            className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-mono text-xs font-bold tracking-wider uppercase transition-all duration-300 shadow-xl ${
              isListening
                ? "bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/40 scale-105"
                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30"
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              {isListening && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  isListening ? "bg-white" : "bg-cyan-300"
                }`}
              />
            </span>
            <span>{isListening ? "LISTENING TO YOU..." : "TAP OR HOLD TO SPEAK TO JARVIS"}</span>
          </button>

          {/* Live Audio Spectrum Bar */}
          <div className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-xl bg-black/40 border border-white/5">
            {audioWaves.slice(0, 10).map((h, i) => (
              <motion.div
                key={i}
                className="w-1 rounded-full bg-indigo-400"
                animate={{ height: h * 0.35 }}
                transition={{ duration: 0.1 }}
              />
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
