"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const METRICS = [
  { label: "Revenue", value: "₹42,200", sub: "+12% today", color: "#10b981", icon: "📈" },
  { label: "Orders", value: "847", sub: "+8% vs avg", color: "#06b6d4", icon: "📦" },
  { label: "Cart Recovery", value: "₹12,400", sub: "26 carts saved", color: "#a78bfa", icon: "💬" },
  { label: "SEO Score", value: "94/100", sub: "Top 12%", color: "#f59e0b", icon: "🔍" },
];

const LIVE_ACTIVITY = [
  { agent: "SEO Agent", action: "Optimising 24 product titles...", icon: "🔍", color: "#06b6d4", active: true },
  { agent: "WhatsApp Agent", action: "Sent recovery to 47 carts — ₹12,400 recovered", icon: "💬", color: "#25d366", active: false },
  { agent: "Pricing Agent", action: "Monitoring 8 competitor prices", icon: "💰", color: "#f59e0b", active: true },
  { agent: "Analytics Agent", action: "Processing weekly revenue report", icon: "📊", color: "#a78bfa", active: true },
];

const AI_BRIEF_LINES = [
  "Good morning. Your store made ₹42,200 today — up 12%.",
  "I recovered 26 abandoned carts while you slept.",
  "SEO is improving. You're now on page 1 for 3 new keywords.",
  "One approval needs your attention — a price update on the Leather Wallet.",
];

const SUGGESTIONS = [
  "What happened with sales today?",
  "Approve all pending changes",
  "Show me SEO performance",
  "Run a flash sale this weekend",
  "Send WhatsApp to abandoned carts",
  "Check inventory levels",
];

type OrbState = "idle" | "listening" | "speaking" | "thinking";

export default function VoiceHome({ onNavigate }: { onNavigate: (mod: string) => void }) {
  const { pendingApprovals, approveItem, addMessage, timeline } = useAppStore();
  const [orbState, setOrbState] = useState<OrbState>("idle");
  const [transcript, setTranscript] = useState("");
  const [aiText, setAiText] = useState(AI_BRIEF_LINES[0]);
  const [briefIdx, setBriefIdx] = useState(0);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [approvalVisible, setApprovalVisible] = useState(false);
  const [activityIdx, setActivityIdx] = useState(0);
  const recognitionRef = useRef<any>(null);
  const typeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check voice support
  useEffect(() => {
    setVoiceSupported(!!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition);
  }, []);

  // Rotate brief lines
  useEffect(() => {
    const t = setInterval(() => {
      setBriefIdx(i => (i + 1) % AI_BRIEF_LINES.length);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    setAiText(AI_BRIEF_LINES[briefIdx]);
  }, [briefIdx]);

  // Rotate activity
  useEffect(() => {
    const t = setInterval(() => setActivityIdx(i => (i + 1) % LIVE_ACTIVITY.length), 3000);
    return () => clearInterval(t);
  }, []);

  // Show approval after a few seconds if there are pending
  useEffect(() => {
    if (pendingApprovals.length > 0) {
      const t = setTimeout(() => setApprovalVisible(true), 2000);
      return () => clearTimeout(t);
    }
  }, [pendingApprovals]);

  const handleAIResponse = useCallback((input: string) => {
    setOrbState("thinking");
    setTimeout(() => {
      setOrbState("speaking");
      const lower = input.toLowerCase();
      let response = "I'm on it! I'll handle that and update you in a moment.";
      if (lower.includes("sale") || lower.includes("revenue")) {
        response = "Revenue today is ₹42,200 — up 12%. Best day this week was Sunday at ₹58,400. Leather Wallet is your top performer.";
        onNavigate("overview");
      } else if (lower.includes("seo")) {
        response = "SEO score is 94 out of 100 — top 12% nationally in your category. I've optimised 24 products this week and you're now ranking page 1 for 3 new keywords.";
        onNavigate("seo");
      } else if (lower.includes("approve") || lower.includes("approval")) {
        response = "You have 1 pending approval — a price update on the Leather Wallet from ₹1,299 to ₹1,499. Confidence is 87%. Shall I execute it?";
        setApprovalVisible(true);
      } else if (lower.includes("flash sale") || lower.includes("sale this weekend")) {
        response = "I'll plan a flash sale this weekend — 20% off slow-moving inventory, WhatsApp + email blast, homepage banner. Expected uplift: ₹85,000. Want me to build it?";
        onNavigate("whatsapp");
      } else if (lower.includes("whatsapp") || lower.includes("cart")) {
        response = "47 abandoned carts worth ₹1,24,000. I've already recovered 26 of them — ₹12,400. Sending the 3rd reminder to the remaining 21 now.";
        onNavigate("whatsapp");
      } else if (lower.includes("inventory")) {
        response = "3 items need attention: Canvas Backpack has 9 days left, Card Holder has 7 days, Duffel Bag has 12 days. Should I prepare reorders?";
        onNavigate("inventory");
      }
      setAiText(response);
      addMessage({ id: Date.now().toString(), role: "user", content: input, timestamp: new Date() });
      addMessage({ id: (Date.now()+1).toString(), role: "ai", content: response, timestamp: new Date(), agent: "CEO Agent" });
      setTimeout(() => setOrbState("idle"), 4000);
    }, 1200);
  }, [onNavigate, addMessage]);

  const startListening = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR() as any;
    rec.lang = "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onstart = () => { setOrbState("listening"); setTranscript(""); };
    rec.onresult = (e: any) => {
      const t = Array.from(e.results as any[]).map((r: any) => r[0].transcript).join("");
      setTranscript(t);
      if (e.results[e.results.length - 1].isFinal) {
        rec.stop();
        handleAIResponse(t);
        setTranscript("");
      }
    };
    rec.onerror = () => setOrbState("idle");
    rec.onend = () => { if (orbState === "listening") setOrbState("idle"); };
    recognitionRef.current = rec;
    rec.start();
  }, [orbState, handleAIResponse]);

  const handleOrbClick = () => {
    if (orbState === "listening") { recognitionRef.current?.stop(); setOrbState("idle"); }
    else if (orbState === "idle") { voiceSupported ? startListening() : simulateVoice(); }
  };

  const simulateVoice = () => {
    setOrbState("listening");
    setTimeout(() => {
      setTranscript("What happened with sales today?");
      setTimeout(() => { handleAIResponse("What happened with sales today?"); setTranscript(""); }, 800);
    }, 1500);
  };

  const orbColors = {
    idle: { core: "rgba(124,58,237,0.85)", ring: "rgba(124,58,237,0.3)", outer: "rgba(124,58,237,0.12)" },
    listening: { core: "rgba(16,185,129,0.9)", ring: "rgba(16,185,129,0.4)", outer: "rgba(16,185,129,0.15)" },
    speaking: { core: "rgba(6,182,212,0.9)", ring: "rgba(6,182,212,0.4)", outer: "rgba(6,182,212,0.15)" },
    thinking: { core: "rgba(167,139,250,0.85)", ring: "rgba(167,139,250,0.3)", outer: "rgba(167,139,250,0.12)" },
  };
  const c = orbColors[orbState];

  return (
    <div className="h-full flex flex-col items-center justify-between relative overflow-hidden py-6 px-8">
      {/* Aurora */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse at 20% 40%, rgba(124,58,237,0.10) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(6,182,212,0.06) 0%, transparent 50%), radial-gradient(ellipse at 50% 100%, rgba(16,185,129,0.04) 0%, transparent 50%)"
      }} />

      {/* Top metrics row */}
      <div className="w-full grid grid-cols-4 gap-3 flex-shrink-0 relative z-10">
        {METRICS.map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="p-3.5 rounded-2xl text-center cursor-pointer transition-all hover:scale-102 active:scale-98"
            style={{ background: `${m.color}08`, border: `1px solid ${m.color}25` }}
            onClick={() => onNavigate(m.label === "SEO Score" ? "seo" : m.label === "Orders" ? "product-ai" : m.label === "Cart Recovery" ? "whatsapp" : "overview")}>
            <div className="text-lg mb-1">{m.icon}</div>
            <div className="text-xl font-bold" style={{ color: m.color }}>{m.value}</div>
            <div className="text-[10px] text-white/35 mt-0.5">{m.label}</div>
            <div className="text-[10px] font-medium mt-0.5" style={{ color: m.color }}>{m.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Center — Orb + voice */}
      <div className="flex flex-col items-center gap-6 relative z-10">

        {/* Transcript / AI text */}
        <AnimatePresence mode="wait">
          <motion.div key={transcript || aiText}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="text-center max-w-md px-4">
            {transcript ? (
              <p className="text-white/60 text-sm italic">"{transcript}"</p>
            ) : (
              <p className="text-white/70 text-sm leading-relaxed font-['Sora',sans-serif]">{aiText}</p>
            )}
          </motion.div>
        </AnimatePresence>

        {/* The Orb */}
        <div className="relative flex items-center justify-center cursor-pointer" onClick={handleOrbClick}>
          {/* Outer glow rings */}
          <motion.div className="absolute rounded-full"
            animate={{ scale: orbState === "listening" ? [1, 1.15, 1] : orbState === "speaking" ? [1, 1.1, 1.05, 1.1, 1] : [1, 1.03, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: orbState === "idle" ? 3 : 1, repeat: Infinity }}
            style={{ width: 240, height: 240, background: `radial-gradient(circle, ${c.outer}, transparent 70%)` }} />

          <motion.div className="absolute rounded-full border"
            animate={{ rotate: 360 }}
            transition={{ duration: orbState === "thinking" ? 3 : 12, repeat: Infinity, ease: "linear" }}
            style={{ width: 200, height: 200, borderColor: c.ring, borderStyle: "dashed", borderWidth: 1.5, opacity: 0.5 }} />

          <motion.div className="absolute rounded-full border"
            animate={{ rotate: -360 }}
            transition={{ duration: orbState === "thinking" ? 2 : 8, repeat: Infinity, ease: "linear" }}
            style={{ width: 170, height: 170, borderColor: c.ring, borderStyle: "dashed", borderWidth: 1, opacity: 0.35 }} />

          {/* Core orb */}
          <motion.div
            animate={{ scale: orbState === "listening" ? [1, 1.08, 1] : orbState === "speaking" ? [1, 1.06, 1.03, 1.06, 1] : [1, 1.025, 1] }}
            transition={{ duration: orbState === "idle" ? 3 : 0.8, repeat: Infinity }}
            className="relative w-36 h-36 rounded-full flex items-center justify-center"
            style={{
              background: `radial-gradient(circle at 35% 35%, ${c.ring.replace("0.4", "0.9")}, ${c.core}, rgba(10,10,15,0.95) 85%)`,
              boxShadow: `0 0 60px ${c.outer.replace("0.12", "0.6")}, 0 0 120px ${c.outer}`,
            }}>
            {/* Content */}
            {orbState === "idle" && (
              <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>
            )}
            {orbState === "listening" && (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              </svg>
            )}
            {orbState === "speaking" && (
              <div className="flex items-end gap-1">
                {[3,6,9,6,3].map((h, i) => (
                  <motion.div key={i} className="w-1 rounded-full bg-white/80"
                    animate={{ height: [`${h}px`, `${h + 12}px`, `${h}px`] }}
                    transition={{ duration: 0.4, delay: i * 0.08, repeat: Infinity, ease: "easeInOut" }} />
                ))}
              </div>
            )}
            {orbState === "thinking" && (
              <div className="flex gap-1.5">
                {[0,1,2].map(i => (
                  <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-white/70"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.8, delay: i * 0.25, repeat: Infinity }} />
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* State label */}
        <div className="flex flex-col items-center gap-1">
          <motion.div key={orbState} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] font-medium"
            style={{ color: orbState === "idle" ? "rgba(255,255,255,0.25)" : orbState === "listening" ? "#10b981" : orbState === "speaking" ? "#06b6d4" : "#a78bfa" }}>
            {orbState === "idle" ? "Tap to speak" : orbState === "listening" ? "Listening..." : orbState === "speaking" ? "Speaking..." : "Thinking..."}
          </motion.div>
          {!voiceSupported && orbState === "idle" && (
            <span className="text-[10px] text-white/20">(Voice not available — click to demo)</span>
          )}
        </div>

        {/* Suggestion chips */}
        {orbState === "idle" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="flex flex-wrap justify-center gap-2 max-w-xl">
            {SUGGESTIONS.slice(0, 4).map(s => (
              <button key={s} onClick={() => handleAIResponse(s)}
                className="px-3.5 py-1.5 rounded-full text-[11px] text-white/50 hover:text-white/80 transition-all"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)" }}>
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Bottom — Live activity */}
      <div className="w-full relative z-10 space-y-2">
        {/* Activity ticker */}
        <div className="flex items-center gap-2 justify-center">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#10b981" }} />
          <AnimatePresence mode="wait">
            <motion.div key={activityIdx} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
              className="text-[11px] text-white/40 flex items-center gap-1.5">
              <span>{LIVE_ACTIVITY[activityIdx].icon}</span>
              <span className="font-medium" style={{ color: LIVE_ACTIVITY[activityIdx].color }}>{LIVE_ACTIVITY[activityIdx].agent}</span>
              <span>{LIVE_ACTIVITY[activityIdx].action}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Module shortcuts */}
        <div className="flex justify-center gap-2 flex-wrap">
          {[
            { label: "Products", mod: "product-ai", icon: "📦", color: "#10b981" },
            { label: "SEO", mod: "seo", icon: "🔍", color: "#06b6d4" },
            { label: "Pricing", mod: "pricing", icon: "💰", color: "#f59e0b" },
            { label: "WhatsApp", mod: "whatsapp", icon: "💬", color: "#25d366" },
            { label: "Decisions", mod: "decisions", icon: "⚖️", color: "#7c3aed" },
            { label: "Journal", mod: "journal", icon: "📋", color: "#a78bfa" },
          ].map(m => (
            <button key={m.mod} onClick={() => onNavigate(m.mod)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-all hover:scale-105"
              style={{ background: `${m.color}10`, border: `1px solid ${m.color}25`, color: m.color }}>
              {m.icon} {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Approval overlay */}
      <AnimatePresence>
        {approvalVisible && pendingApprovals.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-30">
            <div className="rounded-2xl p-5" style={{ background: "rgba(12,12,22,0.96)", border: "1px solid rgba(124,58,237,0.35)", backdropFilter: "blur(24px)", boxShadow: "0 24px 64px rgba(0,0,0,0.6)" }}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs" style={{ background: "rgba(124,58,237,0.2)" }}>⚖️</div>
                <span className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider">AI needs your approval</span>
                <button onClick={() => setApprovalVisible(false)} className="ml-auto text-white/20 hover:text-white/50 text-lg leading-none">×</button>
              </div>
              <p className="text-sm font-semibold text-white/85 mb-1">{pendingApprovals[0]?.title}</p>
              <p className="text-[11px] text-white/45 mb-3 leading-relaxed">{pendingApprovals[0]?.description}</p>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="text-[11px] text-white/30">Confidence</div>
                  <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                    <div className="h-full rounded-full" style={{ width: `${pendingApprovals[0]?.confidence ?? 87}%`, background: "#10b981" }} />
                  </div>
                  <div className="text-[11px] text-green-400 font-bold">{pendingApprovals[0]?.confidence ?? 87}%</div>
                </div>
                <div className="text-[11px] text-purple-300">{pendingApprovals[0]?.impact ?? "+₹18,600/mo"}</div>
              </div>
              <div className="flex gap-3">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { approveItem(pendingApprovals[0].id); setApprovalVisible(false); }}
                  className="flex-1 py-3 rounded-xl font-bold text-sm text-white"
                  style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
                  ✓ Approve
                </motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setApprovalVisible(false)}
                  className="flex-1 py-3 rounded-xl font-medium text-sm text-white/50"
                  style={{ border: "1px solid rgba(255,255,255,0.10)" }}>
                  Decline
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
