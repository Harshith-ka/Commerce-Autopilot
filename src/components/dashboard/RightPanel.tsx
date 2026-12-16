"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import StorePreview from "./StorePreview";
import AnalyticsOverlay from "./AnalyticsOverlay";
import AgentHub from "./AgentHub";

type RightView = "preview" | "analytics" | "agents";

export default function RightPanel() {
  const [view, setView] = useState<RightView>("preview");
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");

  const tabs: { id: RightView; label: string; icon: React.ReactNode }[] = [
    {
      id: "preview",
      label: "Live Preview",
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
    },
    {
      id: "agents",
      label: "Agent Hub",
      icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" /></svg>,
    },
  ];

  return (
    <div className="h-full flex flex-col glass" style={{ borderRadius: 16 }}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        {/* View tabs */}
        <div className="flex gap-1 glass rounded-xl p-1">
          {tabs.map((t) => (
            <button key={t.id}
              onClick={() => setView(t.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: view === t.id ? "rgba(124,58,237,0.2)" : "transparent",
                color: view === t.id ? "#a78bfa" : "rgba(255,255,255,0.35)",
                border: view === t.id ? "1px solid rgba(124,58,237,0.3)" : "1px solid transparent",
              }}>
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Device switcher (only in preview mode) */}
        {view === "preview" && (
          <div className="flex gap-1 glass rounded-xl p-1">
            {(["desktop", "tablet", "mobile"] as const).map((d) => (
              <button key={d}
                onClick={() => setDevice(d)}
                title={d}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                style={{
                  background: device === d ? "rgba(124,58,237,0.2)" : "transparent",
                  color: device === d ? "#a78bfa" : "rgba(255,255,255,0.3)",
                }}>
                {d === "desktop" && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>}
                {d === "tablet" && <svg width="11" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>}
                {d === "mobile" && <svg width="9" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>}
              </button>
            ))}
          </div>
        )}

        {/* Live indicator */}
        <div className="flex items-center gap-1.5 text-xs text-white/30">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#10b981" }} />
          Live
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div key={view}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="h-full">
            {view === "preview" && <StorePreview device={device} />}
            {view === "analytics" && <AnalyticsOverlay />}
            {view === "agents" && <AgentHub />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
