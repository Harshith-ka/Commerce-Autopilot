"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";
import AIOrb from "@/components/orb/AIOrb";
import ChatPanel from "./ChatPanel";
import TimelinePanel from "./TimelinePanel";
import ApprovalsPanel from "./ApprovalsPanel";
import NotificationsPanel from "./NotificationsPanel";

type Tab = "chat" | "timeline" | "approvals" | "notifications";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "chat", label: "Chat", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg> },
  { id: "approvals", label: "Approvals", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
  { id: "timeline", label: "Timeline", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
  { id: "notifications", label: "Alerts", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" /></svg> },
];

export default function LeftPanel({ activeTab, setActiveTab }: { activeTab: Tab; setActiveTab: (t: Tab) => void }) {
  const { pendingApprovals, notifications } = useAppStore();

  const badges: Partial<Record<Tab, number>> = {
    approvals: pendingApprovals.length,
    notifications: notifications.length,
  };

  return (
    <div className="h-full flex flex-col glass" style={{ borderRadius: 16 }}>
      {/* Daily Brief */}
      <div className="p-4 border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <DailyBrief />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-2 border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        {TABS.map((t) => (
          <button key={t.id}
            onClick={() => setActiveTab(t.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition-all relative"
            style={{
              background: activeTab === t.id ? "rgba(124,58,237,0.15)" : "transparent",
              color: activeTab === t.id ? "#a78bfa" : "rgba(255,255,255,0.35)",
              border: activeTab === t.id ? "1px solid rgba(124,58,237,0.3)" : "1px solid transparent",
            }}>
            {t.icon}
            <span className="hidden sm:block">{t.label}</span>
            {badges[t.id] ? (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
                style={{ background: "#ef4444" }}>
                {badges[t.id]}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="h-full">
            {activeTab === "chat" && <ChatPanel />}
            {activeTab === "timeline" && <TimelinePanel />}
            {activeTab === "approvals" && <ApprovalsPanel />}
            {activeTab === "notifications" && <NotificationsPanel />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function DailyBrief() {
  const { isAiSpeaking, isListening, setIsListening, setIsAiSpeaking } = useAppStore();

  const handleOrbClick = () => {
    if (isListening) {
      setIsListening(false);
      setIsAiSpeaking(true);
      setTimeout(() => setIsAiSpeaking(false), 3500);
    } else {
      setIsListening(true);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <AIOrb size="sm" onClick={handleOrbClick} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-white/80">CommercePilot</span>
          {isListening && (
            <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(6,182,212,0.15)", color: "#06b6d4", border: "1px solid rgba(6,182,212,0.3)" }}>
              Listening...
            </span>
          )}
          {isAiSpeaking && (
            <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.3)" }}>
              Speaking
            </span>
          )}
        </div>
        <p className="text-xs text-white/35 mt-0.5 truncate">Revenue ↑12% · 2 approvals pending · Click orb to speak</p>
      </div>
    </div>
  );
}
