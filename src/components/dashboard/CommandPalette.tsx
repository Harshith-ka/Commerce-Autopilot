"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (module: string) => void;
}

const COMMANDS = [
  { label: "Optimise all product SEO",        tag: "SEO",       module: "seo",         icon: "🔍" },
  { label: "Send WhatsApp cart recovery",     tag: "WhatsApp",  module: "whatsapp",    icon: "💬" },
  { label: "View revenue analytics",          tag: "Analytics", module: "overview",    icon: "📊" },
  { label: "Review pending approvals",        tag: "3 pending", module: null,          icon: "⚖️" },
  { label: "Generate 5 blog posts",           tag: "Blog AI",   module: "blog",        icon: "✍️" },
  { label: "Check competitor pricing",        tag: "Pricing",   module: "pricing",     icon: "💰" },
  { label: "Run weekend flash sale",          tag: "Commerce",  module: null,          icon: "⚡" },
  { label: "Sync all marketplace channels",  tag: "Catalog",   module: "catalog",     icon: "🗂️" },
  { label: "Generate product images",         tag: "Studio",    module: "image-studio",icon: "🖼️" },
  { label: "View inventory alerts",           tag: "Inventory", module: "inventory",   icon: "📦" },
  { label: "Launch AI bundle suggestions",    tag: "Bundles",   module: "bundles",     icon: "🎁" },
  { label: "Analyse customer segments",       tag: "Customers", module: "customer",    icon: "👥" },
  { label: "Review negative feedback",        tag: "Reviews",   module: "reviews",     icon: "⭐" },
  { label: "Check ad campaign performance",   tag: "Ads",       module: "advertising", icon: "📢" },
  { label: "Open settings",                   tag: "Settings",  module: "settings",    icon: "⚙️" },
];

const RECENT = ["Optimise all product SEO", "Send WhatsApp cart recovery", "Check competitor pricing"];

export default function CommandPalette({ open, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { addMessage } = useAppStore();

  const filtered = query.trim()
    ? COMMANDS.filter(c => c.label.toLowerCase().includes(query.toLowerCase()) || c.tag.toLowerCase().includes(query.toLowerCase()))
    : COMMANDS;

  const recent = !query.trim() ? RECENT : [];

  const handleSelect = useCallback((cmd: typeof COMMANDS[0]) => {
    if (cmd.module) {
      onNavigate(cmd.module);
    } else {
      addMessage({ id: Date.now().toString(), role: "user", content: cmd.label, timestamp: new Date() });
      addMessage({ id: (Date.now()+1).toString(), role: "ai", content: `Got it — ${cmd.label.toLowerCase()}. I'll handle this now and update you in the timeline.`, timestamp: new Date(), agent: "CEO Agent" });
    }
    onClose();
    setQuery("");
  }, [onNavigate, onClose, addMessage]);

  useEffect(() => {
    if (open) { setQuery(""); setSelected(0); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") { onClose(); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)); }
      if (e.key === "ArrowUp")   { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
      if (e.key === "Enter") { e.preventDefault(); if (filtered[selected]) handleSelect(filtered[selected]); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, filtered, selected, onClose, handleSelect]);

  useEffect(() => { setSelected(0); }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)" }} onClick={onClose} />

          {/* Palette */}
          <motion.div className="fixed z-50 w-full max-w-xl mx-auto rounded-2xl overflow-hidden shadow-2xl"
            style={{ top: "15%", left: "50%", translateX: "-50%", background: "rgba(12,12,20,0.97)", border: "1px solid rgba(255,255,255,0.12)" }}
            initial={{ opacity: 0, scale: 0.95, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.15, ease: "easeOut" }}>

            {/* Search bar */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
                placeholder="What do you want to do?"
                className="flex-1 bg-transparent text-sm text-white/80 placeholder-white/25 outline-none" />
              <kbd className="text-[10px] px-1.5 py-0.5 rounded text-white/25" style={{ border: "1px solid rgba(255,255,255,0.12)" }}>Esc</kbd>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto py-2">
              {recent.length > 0 && (
                <div className="px-3 mb-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-white/20 px-2 py-1.5">Recent</div>
                  {recent.map((r, i) => {
                    const cmd = COMMANDS.find(c => c.label === r);
                    if (!cmd) return null;
                    return (
                      <button key={r} onClick={() => handleSelect(cmd)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all hover:bg-white/5">
                        <span className="text-sm">{cmd.icon}</span>
                        <span className="text-sm text-white/60">{r}</span>
                        <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa" }}>{cmd.tag}</span>
                      </button>
                    );
                  })}
                  <div className="my-2 mx-2 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-white/20 px-2 py-1.5">All Commands</div>
                </div>
              )}

              {filtered.length === 0 && (
                <div className="px-6 py-8 text-center text-sm text-white/30">No commands found for "{query}"</div>
              )}

              <div className="px-3">
                {filtered.map((cmd, i) => (
                  <button key={cmd.label} onClick={() => handleSelect(cmd)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all"
                    style={{ background: i === selected ? "rgba(124,58,237,0.15)" : "transparent" }}
                    onMouseEnter={() => setSelected(i)}>
                    <span className="text-sm">{cmd.icon}</span>
                    <span className="text-sm flex-1" style={{ color: i === selected ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.55)" }}>{cmd.label}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: i === selected ? "rgba(167,139,250,0.2)" : "rgba(255,255,255,0.05)", color: i === selected ? "#a78bfa" : "rgba(255,255,255,0.25)" }}>
                      {cmd.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center gap-4 px-4 py-2.5 border-t text-[10px] text-white/20" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
              <span><kbd className="border rounded px-1" style={{ borderColor: "rgba(255,255,255,0.12)" }}>↑</kbd><kbd className="border rounded px-1 ml-0.5" style={{ borderColor: "rgba(255,255,255,0.12)" }}>↓</kbd> navigate</span>
              <span><kbd className="border rounded px-1" style={{ borderColor: "rgba(255,255,255,0.12)" }}>↵</kbd> execute</span>
              <span><kbd className="border rounded px-1" style={{ borderColor: "rgba(255,255,255,0.12)" }}>Esc</kbd> close</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
