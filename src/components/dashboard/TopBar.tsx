"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";
import AIOrb from "@/components/orb/AIOrb";

const AGENTS = ["CEO Agent", "SEO Agent", "Design Agent", "Pricing Agent", "Email Agent", "WhatsApp Agent", "Analytics Agent", "Blog Agent"];

export default function TopBar({ onCmdK }: { onCmdK?: () => void }) {
  const { userName, automationMode, setAutomationMode, activeAgent, notifications, isAiSpeaking, isListening, setIsListening, setIsAiSpeaking } = useAppStore();
  const [showAgents, setShowAgents] = useState(false);

  const modeColors = {
    manual: "#6b7280",
    approval: "#f59e0b",
    smart: "#06b6d4",
    autopilot: "#10b981",
  };

  const handleOrbClick = () => {
    if (isListening) {
      setIsListening(false);
      setIsAiSpeaking(true);
      setTimeout(() => setIsAiSpeaking(false), 3000);
    } else {
      setIsListening(true);
    }
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 relative z-10">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="font-bold text-white/90 text-sm tracking-tight">CommercePilot</span>
        <span className="text-white/20 text-xs ml-1 hidden sm:block">AI Commerce OS</span>
      </div>

      {/* Center — Orb + Active Agent */}
      <div className="flex items-center gap-3">
        <AIOrb size="sm" onClick={handleOrbClick} />
        <div className="relative">
          <button
            onClick={() => setShowAgents(!showAgents)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass text-xs text-white/50 hover:text-white/80 transition-all">
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#10b981" }} />
            {activeAgent ?? "AI Active"}
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          {showAgents && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="absolute top-full mt-2 left-1/2 -translate-x-1/2 glass-strong rounded-2xl p-2 min-w-48 z-50"
              style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
              {AGENTS.map((a) => (
                <button key={a}
                  onClick={() => { useAppStore.getState().setActiveAgent(a); setShowAgents(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/60 hover:text-white/90 hover:bg-white/5 transition-all text-left">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "rgba(124,58,237,0.6)" }} />
                  {a}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Right — mode, notifications, user */}
      <div className="flex items-center gap-3">
        {/* Automation mode */}
        <div className="flex items-center gap-1 glass rounded-xl p-1">
          {(["manual", "approval", "smart", "autopilot"] as const).map((m) => (
            <button key={m}
              onClick={() => setAutomationMode(m)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-all"
              style={{
                background: automationMode === m ? `${modeColors[m]}20` : "transparent",
                color: automationMode === m ? modeColors[m] : "rgba(255,255,255,0.3)",
                border: automationMode === m ? `1px solid ${modeColors[m]}40` : "1px solid transparent",
              }}>
              {m}
            </button>
          ))}
        </div>

        {/* ⌘K shortcut button */}
        <button onClick={onCmdK}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl glass text-[11px] text-white/30 hover:text-white/60 transition-all"
          style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <span>Search</span>
          <kbd className="text-[9px] px-1 py-0.5 rounded" style={{ border: "1px solid rgba(255,255,255,0.12)" }}>⌘K</kbd>
        </button>

        {/* Notifications badge */}
        <div className="relative">
          <button className="w-8 h-8 rounded-xl glass flex items-center justify-center text-white/40 hover:text-white/70 transition-all">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </button>
          {notifications.length > 0 && (
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
              style={{ background: "#ef4444" }}>
              {notifications.length}
            </div>
          )}
        </div>

        {/* User */}
        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4c1d95)" }}>
          {userName ? userName[0].toUpperCase() : "U"}
        </div>
      </div>
    </div>
  );
}
