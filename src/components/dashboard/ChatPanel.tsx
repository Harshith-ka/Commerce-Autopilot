"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const QUICK_ACTIONS = [
  "Improve my homepage",
  "Recover abandoned carts",
  "Analyse this week's sales",
  "Update product SEO",
  "Launch a flash sale",
];

const AI_RESPONSES: Record<string, string> = {
  default: "I'm on it! Let me analyse your store data and prepare the best approach. I'll update you with a plan in a moment.",
  "improve my homepage": "Great idea! I'll analyse your current homepage performance, check competitor benchmarks, and design an optimised layout. Based on your traffic data, I expect a 6-9% conversion lift. Want me to show you a preview first?",
  "recover abandoned carts": "I've identified 47 abandoned carts worth ₹1,24,000. I'll launch a WhatsApp recovery sequence — 3 messages over 48 hours with a 10% discount on the 3rd. Expected recovery rate: 22-28%. Approve?",
  "analyse this week's sales": "This week: Revenue ₹2,34,500 (↑12%), 847 orders (↑8%), AOV ₹277 (↑4%). Top performer: Leather Wallet — 203 units. Slow mover: Blue Denim Jacket — recommend a bundle offer or discount.",
  "update product seo": "I'll optimise titles, descriptions, meta tags, schema markup, and FAQ sections for all 234 products. Estimated impact: +18% organic traffic in 60 days. Starting with your 20 highest-traffic products first. Proceed?",
  "launch a flash sale": "I'll create a 24-hour flash sale: 20% off on slow-moving inventory, WhatsApp + Email blast to 12,400 subscribers, homepage banner update, and countdown timer. Expected uplift: ₹85,000–₹1,20,000. Ready to launch?",
};

export default function ChatPanel() {
  const { chatMessages, addMessage, userName, setIsListening, isListening } = useAppStore();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const startVoice = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported in this browser. Try Chrome."); return; }
    const rec = new SR() as any;
    rec.lang = "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onstart = () => { setVoiceActive(true); setIsListening(true); };
    rec.onresult = (e: any) => {
      const transcript = Array.from(e.results as any[]).map((r: any) => r[0].transcript).join("");
      setInput(transcript);
      if (e.results[e.results.length - 1].isFinal) {
        setVoiceActive(false); setIsListening(false);
        sendMessage(transcript);
        setInput("");
      }
    };
    rec.onerror = () => { setVoiceActive(false); setIsListening(false); };
    rec.onend = () => { setVoiceActive(false); setIsListening(false); };
    recognitionRef.current = rec;
    rec.start();
  }, [setIsListening]);

  const stopVoice = useCallback(() => {
    recognitionRef.current?.stop();
    setVoiceActive(false); setIsListening(false);
  }, [setIsListening]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  const sendMessage = (text?: string) => {
    const content = text ?? input.trim();
    if (!content) return;
    setInput("");

    addMessage({ id: Date.now().toString(), role: "user", content, timestamp: new Date() });
    setIsTyping(true);

    const key = content.toLowerCase();
    const response = Object.keys(AI_RESPONSES).find((k) => key.includes(k) && k !== "default")
      ? AI_RESPONSES[Object.keys(AI_RESPONSES).find((k) => key.includes(k) && k !== "default")!]
      : AI_RESPONSES.default;

    setTimeout(() => {
      setIsTyping(false);
      addMessage({ id: (Date.now() + 1).toString(), role: "ai", content: response, timestamp: new Date(), agent: "CEO Agent" });
    }, 1800);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence initial={false}>
          {chatMessages.map((msg) => (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
              {msg.role === "ai" && (
                <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center mt-1"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="3" /></svg>
                </div>
              )}
              <div className="max-w-[85%]">
                {msg.role === "ai" && msg.agent && (
                  <div className="text-[10px] text-white/30 mb-1 ml-1">{msg.agent}</div>
                )}
                <div className="px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed"
                  style={{
                    background: msg.role === "ai" ? "rgba(255,255,255,0.05)" : "linear-gradient(135deg, #7c3aed, #6d28d9)",
                    color: msg.role === "ai" ? "rgba(255,255,255,0.8)" : "white",
                    border: msg.role === "ai" ? "1px solid rgba(255,255,255,0.06)" : "none",
                    borderRadius: msg.role === "ai" ? "4px 18px 18px 18px" : "18px 4px 18px 18px",
                  }}>
                  {msg.content}
                </div>
                <div className="text-[10px] text-white/20 mt-1 px-1">
                  {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </motion.div>
          ))}

          {isTyping && (
            <motion.div key="typing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="3" /></svg>
              </div>
              <div className="px-4 py-3 rounded-2xl flex gap-1.5"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "4px 18px 18px 18px" }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full typing-dot" style={{ background: "#a78bfa" }} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Quick actions */}
      <div className="px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-none">
        {QUICK_ACTIONS.map((a) => (
          <button key={a}
            onClick={() => sendMessage(a)}
            className="flex-shrink-0 px-3 py-1.5 rounded-full text-[11px] text-white/40 hover:text-white/70 transition-all"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
            {a}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 pt-0">
        <div className="flex gap-2 items-end glass rounded-2xl px-3 py-2.5"
          style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
          <textarea
            rows={1}
            placeholder="Ask CommercePilot anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            className="flex-1 bg-transparent text-sm text-white/80 placeholder-white/20 outline-none resize-none"
            style={{ maxHeight: 80 }}
          />
          {/* Voice button */}
          <button onClick={voiceActive ? stopVoice : startVoice}
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all hover:scale-105 active:scale-95 flex-shrink-0"
            style={{ background: voiceActive ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.05)", border: `1px solid ${voiceActive ? "rgba(239,68,68,0.40)" : "rgba(255,255,255,0.08)"}` }}>
            {voiceActive ? (
              <span className="flex gap-0.5">{[0,1,2].map(i => <span key={i} className="w-0.5 rounded-full bg-red-400" style={{ height: `${8 + i * 3}px`, animationDelay: `${i * 0.1}s` }} />)}</span>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
            )}
          </button>
          <button onClick={() => sendMessage()}
            disabled={!input.trim()}
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-30 transition-all hover:scale-105 active:scale-95"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
