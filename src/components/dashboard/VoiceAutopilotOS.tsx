"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AIOrb from "@/components/orb/AIOrb";
import { useAppStore } from "@/lib/store";

type AgentState = "IDLE" | "LISTENING" | "THINKING" | "SPEAKING" | "EXECUTING";

interface VoiceMessage {
  id: string;
  sender: "jarvis" | "user";
  text: string;
  timestamp: string;
  widgetType?: "PRICING_RADAR" | "STOREFRONT_PREVIEW" | "CATALOG_SYNC" | "SEO_ANSWER" | "REVENUE_TELEMETRY";
  widgetData?: any;
}

const INITIAL_MESSAGES: VoiceMessage[] = [
  {
    id: "msg-1",
    sender: "jarvis",
    text: "Good afternoon. I am Jarvis, your autonomous commerce co-pilot. I have audited OrganicHub overnight across 7 sales channels.",
    timestamp: "16:48",
    widgetType: "REVENUE_TELEMETRY",
    widgetData: {
      dailyRevenue: "₹1,42,850",
      revenueGrowth: "+18.4% vs yesterday",
      activeCarts: 14,
      autonomousActionsToday: 24,
    },
  },
  {
    id: "msg-2",
    sender: "jarvis",
    text: "I identified a pricing elasticity opportunity on your top-selling Organic Matcha Powder. Raising the price by ₹200 will increase monthly margin by ₹18,600 with zero projected volume loss.",
    timestamp: "16:49",
    widgetType: "PRICING_RADAR",
    widgetData: {
      sku: "Organic Ceremonial Matcha Powder (500g)",
      currentPrice: "₹1,299",
      recommendedPrice: "₹1,499",
      marginLift: "+₹18,600 / mo",
      confidence: 92,
      status: "PENDING_APPROVAL",
    },
  },
];

export default function VoiceAutopilotOS() {
  const {
    isListening,
    setIsListening,
    isAiSpeaking,
    setIsAiSpeaking,
    connectedStore,
  } = useAppStore();

  const [agentState, setAgentState] = useState<AgentState>("IDLE");
  const [messages, setMessages] = useState<VoiceMessage[]>(INITIAL_MESSAGES);
  const [inputPrompt, setInputPrompt] = useState("");
  const [activePreviewDevice, setActivePreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Sync agentState with store listening status
  useEffect(() => {
    if (isListening) {
      setAgentState("LISTENING");
    } else if (isAiSpeaking) {
      setAgentState("SPEAKING");
    } else {
      setAgentState("IDLE");
    }
  }, [isListening, isAiSpeaking]);

  const handleSendVoiceOrTextCommand = (commandText: string) => {
    if (!commandText.trim()) return;

    const userMsg: VoiceMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: commandText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt("");
    setAgentState("THINKING");

    // Simulate Voice Agent thinking and rendering Generative UI
    setTimeout(() => {
      setAgentState("SPEAKING");
      setIsAiSpeaking(true);

      const lower = commandText.toLowerCase();
      let responseMsg: VoiceMessage;

      if (lower.includes("preview") || lower.includes("homepage") || lower.includes("design") || lower.includes("hero")) {
        responseMsg = {
          id: `ai-${Date.now()}`,
          sender: "jarvis",
          text: "I have redesigned the Homepage Hero section with lifestyle imagery and a higher-conversion CTA. Here is the interactive live storefront preview.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          widgetType: "STOREFRONT_PREVIEW",
          widgetData: {
            title: "Homepage Hero Optimization v3.2",
            conversionLift: "+7.4% expected CVR",
          },
        };
      } else if (lower.includes("seo") || lower.includes("answer") || lower.includes("google") || lower.includes("perplexity")) {
        responseMsg = {
          id: `ai-${Date.now()}`,
          sender: "jarvis",
          text: "I injected structured Answer Engine schemas across your 24 highest-traffic herbal tea pages. Here is your live ranking inside Perplexity Pro and Google AI Overview.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          widgetType: "SEO_ANSWER",
          widgetData: {
            cluster: "Best Organic Matcha India",
            aiRank: "#1 Citation in Perplexity & ChatGPT",
            trafficLift: "+18% Organic AI Traffic",
          },
        };
      } else if (lower.includes("sync") || lower.includes("meta") || lower.includes("catalog") || lower.includes("amazon")) {
        responseMsg = {
          id: `ai-${Date.now()}`,
          sender: "jarvis",
          text: "I have synchronized all 234 SKUs across Meta Shops, Google Merchant, Amazon India, and Flipkart. Zero validation errors.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          widgetType: "CATALOG_SYNC",
          widgetData: {
            syncedCount: 234,
            channels: ["Meta Shops", "Google Merchant", "Amazon", "Flipkart"],
            status: "ALL SYNCED",
          },
        };
      } else {
        responseMsg = {
          id: `ai-${Date.now()}`,
          sender: "jarvis",
          text: `Executing autonomous optimization for "${commandText}". I have updated your store parameters and verified margin impact across channels.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          widgetType: "REVENUE_TELEMETRY",
          widgetData: {
            dailyRevenue: "₹1,48,200",
            revenueGrowth: "+21.2% vs baseline",
            activeCarts: 18,
            autonomousActionsToday: 25,
          },
        };
      }

      setMessages((prev) => [...prev, responseMsg]);

      setTimeout(() => {
        setIsAiSpeaking(false);
        setAgentState("IDLE");
      }, 3500);
    }, 1400);
  };

  const handleApproveAction = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === msgId && m.widgetData) {
          return {
            ...m,
            widgetData: {
              ...m.widgetData,
              status: "APPROVED_AND_EXECUTED",
            },
          };
        }
        return m;
      })
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#060609] text-[#f1f3f7] relative overflow-hidden">
      {/* Subtle Deep Space Obsidian Lighting */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 18%, rgba(99, 102, 241, 0.11) 0%, transparent 55%), radial-gradient(circle at 80% 90%, rgba(6, 182, 212, 0.05) 0%, transparent 45%)",
        }}
      />

      {/* Top Voice Agent System Header */}
      <header className="w-full h-14 px-6 flex items-center justify-between flex-shrink-0 z-20 border-b border-white/[0.07] bg-[#060609]/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white text-xs tracking-tight">
                JARVIS CORE
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/[0.05] border border-white/10 text-white/50">
                VOICE AUTOPILOT OS
              </span>
            </div>
            <div className="text-[10px] font-mono text-white/35">
              STORE: {connectedStore || "ORGANICHUB FLAGSHIP"}
            </div>
          </div>
        </div>

        {/* Live Audio & Agent Status Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08]">
            <span
              className={`w-2 h-2 rounded-full ${
                agentState === "LISTENING"
                  ? "bg-rose-500 animate-ping"
                  : agentState === "SPEAKING"
                  ? "bg-cyan-400 animate-pulse"
                  : agentState === "THINKING"
                  ? "bg-amber-400 animate-pulse"
                  : "bg-emerald-400"
              }`}
            />
            <span className="text-[11px] font-mono font-bold text-white/80">
              {agentState === "IDLE"
                ? "JARVIS READY"
                : agentState === "LISTENING"
                ? "LISTENING TO VOICE..."
                : agentState === "THINKING"
                ? "JARVIS REASONING..."
                : "JARVIS SPEAKING"}
            </span>
          </div>
        </div>
      </header>

      {/* Center Stage: The Voice Orb + Generative UI Action Stream */}
      <main className="flex-1 overflow-y-auto px-4 md:px-12 py-8 relative z-10 flex flex-col items-center">
        <div className="w-full max-w-4xl flex flex-col items-center">
          {/* THE JARVIS VOICE ORB (Pulsing Centerpiece) */}
          <div className="my-6 relative flex flex-col items-center justify-center">
            <motion.div
              animate={
                agentState === "SPEAKING"
                  ? { scale: [1, 1.08, 1] }
                  : agentState === "LISTENING"
                  ? { scale: [1, 1.15, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <AIOrb
                size="xl"
                onClick={() => {
                  if (isListening) {
                    setIsListening(false);
                    setAgentState("IDLE");
                  } else {
                    setIsListening(true);
                    setAgentState("LISTENING");
                  }
                }}
              />
            </motion.div>

            <div className="mt-3 text-center">
              <span className="text-xs font-mono text-white/40 uppercase tracking-widest">
                {isListening
                  ? "Tap orb to finish speaking"
                  : "Tap orb to speak or type command below"}
              </span>
            </div>
          </div>

          {/* GENERATIVE UI VOICE CONVERSATION & HOLO-WIDGET STAGE */}
          <div className="w-full space-y-6 mt-4 pb-12">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                {/* Dialogue Bubble */}
                <div
                  className={`max-w-2xl px-5 py-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-indigo-600 text-white font-medium shadow-lg shadow-indigo-600/20 rounded-br-none"
                      : "bg-[#11131c] text-white/90 border border-white/[0.09] shadow-xl rounded-bl-none font-sans"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-50">
                      {msg.sender === "jarvis" ? "JARVIS CORE · VOICE AI" : "EXECUTIVE COMMAND"}
                    </span>
                    <span className="text-[10px] font-mono opacity-40">
                      {msg.timestamp}
                    </span>
                  </div>
                  <div>{msg.text}</div>
                </div>

                {/* GENERATIVE UI ACTION WIDGETS (Rendered dynamically by Jarvis) */}
                {msg.widgetType && msg.widgetData && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, delay: 0.15 }}
                    className="w-full max-w-2xl mt-3 p-5 rounded-2xl bg-[#0f111a]/95 border border-white/[0.12] shadow-2xl backdrop-blur-2xl"
                  >
                    {/* WIDGET TYPE 1: REVENUE TELEMETRY HUD */}
                    {msg.widgetType === "REVENUE_TELEMETRY" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                          <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                            AUTONOMOUS STORE TELEMETRY
                          </span>
                          <span className="text-xs font-mono text-emerald-400 font-bold">
                            {msg.widgetData.revenueGrowth}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-3 pt-1">
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                            <div className="text-[10px] font-mono text-white/40">
                              24H REVENUE
                            </div>
                            <div className="text-xl font-mono font-bold text-white mt-1">
                              {msg.widgetData.dailyRevenue}
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                            <div className="text-[10px] font-mono text-white/40">
                              ACTIVE CARTS
                            </div>
                            <div className="text-xl font-mono font-bold text-white mt-1">
                              {msg.widgetData.activeCarts}
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                            <div className="text-[10px] font-mono text-white/40">
                              AI ACTIONS TODAY
                            </div>
                            <div className="text-xl font-mono font-bold text-emerald-400 mt-1">
                              {msg.widgetData.autonomousActionsToday} executed
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* WIDGET TYPE 2: PRICING OPPORTUNITY & APPROVAL CARD */}
                    {msg.widgetType === "PRICING_RADAR" && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              PRICING OPPORTUNITY
                            </span>
                            <span className="text-xs font-mono text-white/50">
                              Confidence: {msg.widgetData.confidence}%
                            </span>
                          </div>
                          <span className="text-sm font-mono font-bold text-emerald-400">
                            {msg.widgetData.marginLift}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-between">
                          <div>
                            <div className="text-xs font-semibold text-white">
                              {msg.widgetData.sku}
                            </div>
                            <div className="text-[11px] text-white/50 mt-0.5">
                              Current Price:{" "}
                              <span className="line-through text-white/40">
                                {msg.widgetData.currentPrice}
                              </span>{" "}
                              → Recommended:{" "}
                              <span className="text-emerald-400 font-bold">
                                {msg.widgetData.recommendedPrice}
                              </span>
                            </div>
                          </div>

                          {msg.widgetData.status === "APPROVED_AND_EXECUTED" ? (
                            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
                              ✓ EXECUTED
                            </span>
                          ) : (
                            <button
                              onClick={() => handleApproveAction(msg.id)}
                              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-xs transition-all shadow-lg shadow-emerald-500/20"
                            >
                              Approve & Execute Now
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* WIDGET TYPE 3: STOREFRONT GENERATIVE PREVIEW */}
                    {msg.widgetType === "STOREFRONT_PREVIEW" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-mono font-bold text-cyan-400 uppercase">
                              {msg.widgetData.title}
                            </div>
                            <div className="text-[11px] text-white/50">
                              Projected conversion lift:{" "}
                              <span className="text-emerald-400 font-semibold">
                                {msg.widgetData.conversionLift}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 bg-white/[0.05] p-1 rounded-lg border border-white/[0.08]">
                            <button
                              onClick={() => setActivePreviewDevice("desktop")}
                              className={`px-2 py-1 rounded text-[10px] font-mono transition-all ${
                                activePreviewDevice === "desktop"
                                  ? "bg-white/15 text-white"
                                  : "text-white/40"
                              }`}
                            >
                              DESKTOP
                            </button>
                            <button
                              onClick={() => setActivePreviewDevice("mobile")}
                              className={`px-2 py-1 rounded text-[10px] font-mono transition-all ${
                                activePreviewDevice === "mobile"
                                  ? "bg-white/15 text-white"
                                  : "text-white/40"
                              }`}
                            >
                              MOBILE
                            </button>
                          </div>
                        </div>

                        {/* Interactive Storefront Mock Stage */}
                        <div className="w-full h-48 rounded-xl bg-[#080a11] border border-white/10 overflow-hidden relative flex flex-col justify-center items-center p-6 text-center">
                          <div className="absolute top-2 left-3 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-rose-500/60" />
                            <span className="w-2 h-2 rounded-full bg-amber-500/60" />
                            <span className="w-2 h-2 rounded-full bg-emerald-500/60" />
                            <span className="text-[9px] font-mono text-white/30 ml-2">
                              organichub.store/live-preview
                            </span>
                          </div>

                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono mb-2">
                            100% CERTIFIED ORGANIC
                          </span>
                          <h3 className="text-lg font-bold text-white">
                            Pure Herbal Vitality, Delivered Daily
                          </h3>
                          <p className="text-xs text-white/60 max-w-sm mt-1">
                            Cold-pressed organic matcha & artisan herbal teas sourced directly from high-altitude estates.
                          </p>
                          <div className="flex gap-2 mt-3">
                            <button className="px-4 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-semibold">
                              Shop New Harvest →
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* WIDGET TYPE 4: SEO ANSWER ENGINE CITATION HUD */}
                    {msg.widgetType === "SEO_ANSWER" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                          <span className="text-xs font-mono font-bold text-cyan-400">
                            AI ANSWER ENGINE CITATION RADAR
                          </span>
                          <span className="text-xs font-mono text-emerald-400 font-bold">
                            {msg.widgetData.trafficLift}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                          <div>
                            <div className="text-xs font-semibold text-white">
                              Query Cluster: {msg.widgetData.cluster}
                            </div>
                            <div className="text-xs font-mono text-emerald-400 mt-0.5">
                              {msg.widgetData.aiRank}
                            </div>
                          </div>
                          <span className="text-xs font-mono px-2 py-1 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                            SCHEMA INJECTED
                          </span>
                        </div>
                      </div>
                    )}

                    {/* WIDGET TYPE 5: CATALOG OMNICHANNEL SYNC */}
                    {msg.widgetType === "CATALOG_SYNC" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-pink-400">
                            OMNICHANNEL CATALOG BROADCAST
                          </span>
                          <span className="text-xs font-mono text-emerald-400 font-bold">
                            {msg.widgetData.syncedCount} SKUs LIVE
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {msg.widgetData.channels.map((ch: string) => (
                            <div
                              key={ch}
                              className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-center"
                            >
                              <div className="text-xs font-semibold text-white">
                                {ch}
                              </div>
                              <div className="text-[10px] font-mono text-emerald-400 mt-0.5">
                                ✓ SYNCED
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </main>

      {/* BOTTOM VOICE & NATURAL LANGUAGE COMMAND INPUT DOCK */}
      <footer className="w-full max-w-3xl mx-auto px-4 pb-6 flex-shrink-0 z-30">
        {/* Quick Voice Prompt Suggestions */}
        <div className="flex items-center justify-center gap-2 mb-2.5 overflow-x-auto pb-1">
          {[
            "Jarvis, audit store margin & pricing",
            "Preview homepage hero redesign",
            "Optimize 24 SEO pages for Perplexity",
            "Sync catalog across Meta & Google",
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSendVoiceOrTextCommand(prompt)}
              className="px-3 py-1 rounded-full bg-[#11131c] hover:bg-[#181b28] border border-white/[0.09] text-[11px] font-medium text-white/70 hover:text-white transition-all whitespace-nowrap"
            >
              ✦ {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-2 rounded-2xl bg-[#0e1017]/90 border border-white/[0.14] shadow-2xl backdrop-blur-2xl flex items-center gap-2">
          {/* Microphone Toggle Button */}
          <button
            onClick={() => {
              const nextState = !isListening;
              setIsListening(nextState);
              if (nextState) {
                setAgentState("LISTENING");
                // Simulate spoken command after 3 seconds
                setTimeout(() => {
                  if (isListening) {
                    setIsListening(false);
                    handleSendVoiceOrTextCommand("Jarvis, audit store margin & pricing");
                  }
                }, 4000);
              } else {
                setAgentState("IDLE");
              }
            }}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
              isListening
                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30 scale-105"
                : "bg-white/[0.05] hover:bg-white/[0.1] text-white/80 border border-white/10"
            }`}
            title="Toggle Voice Microphone"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
          </button>

          {/* Text Input Fallback */}
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSendVoiceOrTextCommand(inputPrompt);
              }
            }}
            placeholder={
              isListening
                ? "Listening to voice instruction..."
                : "Speak to Jarvis or type instruction..."
            }
            className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none font-sans"
          />

          {/* Send / Execute Button */}
          <button
            onClick={() => handleSendVoiceOrTextCommand(inputPrompt)}
            disabled={!inputPrompt.trim()}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold font-mono transition-all ${
              inputPrompt.trim()
                ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25"
                : "bg-white/[0.04] text-white/30 cursor-not-allowed"
            }`}
          >
            EXECUTE ↵
          </button>
        </div>
      </footer>
    </div>
  );
}
