"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore, type AutomationMode } from "@/lib/store";

interface AutopilotHeaderProps {
  onOpenSearch: () => void;
  onNavigateHome: () => void;
  activeModuleName?: string;
}

const AUTOMATION_MODES: {
  id: AutomationMode;
  label: string;
  badge: string;
  description: string;
  color: string;
}[] = [
  {
    id: "manual",
    label: "Manual Pilot",
    badge: "MANUAL",
    description: "AI provides insights; you execute every action.",
    color: "#8a91a4",
  },
  {
    id: "approval",
    label: "Approval Mode",
    badge: "1-CLICK APPROVE",
    description: "AI prepares high-confidence changes for 1-click review.",
    color: "#6366f1",
  },
  {
    id: "smart",
    label: "Smart Autopilot",
    badge: "HYBRID AI",
    description: "AI auto-executes low risk; requires approval for pricing/layout.",
    color: "#06b6d4",
  },
  {
    id: "autopilot",
    label: "Full Autopilot",
    badge: "AUTOPILOT LIVE",
    description: "20+ agents run 24/7 autonomous optimization & execution.",
    color: "#10b981",
  },
];

export default function AutopilotHeader({
  onOpenSearch,
  onNavigateHome,
  activeModuleName,
}: AutopilotHeaderProps) {
  const {
    automationMode,
    setAutomationMode,
    connectedStore,
    pendingApprovals,
    isListening,
    setIsListening,
  } = useAppStore();

  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [storeMenuOpen, setStoreMenuOpen] = useState(false);

  const currentMode =
    AUTOMATION_MODES.find((m) => m.id === automationMode) ||
    AUTOMATION_MODES[3];

  return (
    <header className="w-full h-14 px-5 flex items-center justify-between flex-shrink-0 z-40 border-b border-white/[0.08] bg-[#08090c]/90 backdrop-blur-xl">
      {/* Left: Brand / System Identity + Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onNavigateHome}
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366f1] to-[#4f46e5] flex items-center justify-center shadow-md shadow-indigo-500/20 border border-white/10 group-hover:scale-105 transition-transform">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="flex flex-col text-left">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-white text-sm tracking-tight">
                CommercePilot
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold tracking-wider uppercase rounded bg-indigo-500/15 text-indigo-400 border border-indigo-500/25">
                OS 3.2
              </span>
            </div>
            <span className="text-[10px] font-mono text-white/40 tracking-wider">
              AUTONOMOUS COMMERCE SYSTEM
            </span>
          </div>
        </button>

        {activeModuleName && (
          <div className="flex items-center gap-2 pl-3 ml-2 border-l border-white/10 text-xs">
            <span className="text-white/40">Cockpit</span>
            <span className="text-white/30">/</span>
            <span className="font-medium text-white/90">
              {activeModuleName}
            </span>
          </div>
        )}
      </div>

      {/* Center: Autonomous Mode Telemetry Selector */}
      <div className="hidden md:flex items-center gap-2">
        {/* Autopilot Mode Pill */}
        <div className="relative">
          <button
            onClick={() => setModeMenuOpen((p) => !p)}
            className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border bg-[#131620] hover:bg-[#181c2a] transition-all"
            style={{
              borderColor: `${currentMode.color}40`,
              boxShadow: `0 0 16px ${currentMode.color}15`,
            }}
          >
            <span className="relative flex h-2 w-2">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ backgroundColor: currentMode.color }}
              />
              <span
                className="relative inline-flex rounded-full h-2 w-2"
                style={{ backgroundColor: currentMode.color }}
              />
            </span>

            <span className="text-xs font-mono font-medium tracking-wide text-white/90">
              {currentMode.badge}
            </span>

            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-white/40"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          <AnimatePresence>
            {modeMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setModeMenuOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-11 left-1/2 -translate-x-1/2 w-80 p-2 rounded-2xl glass-panel z-50 space-y-1 shadow-2xl"
                >
                  <div className="px-2.5 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-white/40 border-b border-white/10">
                    System Execution Mode
                  </div>
                  {AUTOMATION_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => {
                        setAutomationMode(mode.id);
                        setModeMenuOpen(false);
                      }}
                      className={`w-full flex flex-col items-start px-3 py-2 rounded-xl text-left transition-all ${
                        automationMode === mode.id
                          ? "bg-white/10 border border-white/15"
                          : "hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-semibold text-white">
                          {mode.label}
                        </span>
                        <span
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                          style={{
                            color: mode.color,
                            backgroundColor: `${mode.color}15`,
                          }}
                        >
                          {mode.badge}
                        </span>
                      </div>
                      <span className="text-[11px] text-white/50 mt-0.5">
                        {mode.description}
                      </span>
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Live Active Telemetry Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-xs">
          <span className="text-white/40 font-mono">AGENTS:</span>
          <span className="font-mono font-bold text-emerald-400">7 RUNNING</span>
          <span className="text-white/20">|</span>
          <span className="text-white/40 font-mono">SYNC:</span>
          <span className="font-mono text-white/80">0.4s</span>
        </div>
      </div>

      {/* Right: Quick Commands & System Controls */}
      <div className="flex items-center gap-2.5">
        {/* Voice Autopilot Orb Button */}
        <button
          onClick={() => setIsListening(!isListening)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
            isListening
              ? "bg-rose-500/15 border-rose-500/40 text-rose-300 shadow-lg shadow-rose-500/20"
              : "bg-white/[0.03] border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.06]"
          }`}
        >
          <span className="relative flex h-2 w-2">
            {isListening && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isListening ? "bg-rose-500" : "bg-indigo-400"
              }`}
            />
          </span>
          <span>{isListening ? "Listening..." : "Voice Command"}</span>
        </button>

        {/* Pending Approvals Counter */}
        {pendingApprovals.length > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>{pendingApprovals.length} Approval Pending</span>
          </div>
        )}

        {/* Store Switcher */}
        <div className="relative">
          <button
            onClick={() => setStoreMenuOpen((p) => !p)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs text-white/80 hover:bg-white/[0.06] transition-all"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="font-medium">
              {connectedStore || "OrganicHub Flagship"}
            </span>
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-white/40"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>

        {/* Global Search / Command Palette Shortcut */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] text-white/50 hover:text-white/90 text-xs transition-all"
          title="Command Palette (⌘K)"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <span className="hidden sm:inline">Command HUD</span>
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white/[0.07] border border-white/[0.1] rounded text-white/60">
            ⌘K
          </kbd>
        </button>
      </div>
    </header>
  );
}
