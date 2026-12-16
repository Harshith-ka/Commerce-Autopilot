"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

interface AIOrbProps {
  size?: "sm" | "md" | "lg" | "xl";
  onClick?: () => void;
  className?: string;
}

const sizes = {
  sm: { outer: 48, inner: 32, ring: 64 },
  md: { outer: 72, inner: 48, ring: 96 },
  lg: { outer: 120, inner: 80, ring: 160 },
  xl: { outer: 200, inner: 140, ring: 280 },
};

export default function AIOrb({ size = "md", onClick, className = "" }: AIOrbProps) {
  const { isAiSpeaking, isListening } = useAppStore();
  const s = sizes[size];

  return (
    <div
      className={`relative flex items-center justify-center cursor-pointer select-none ${className}`}
      style={{ width: s.outer, height: s.outer }}
      onClick={onClick}
    >
      {/* Pulsing rings when speaking or listening */}
      <AnimatePresence>
        {(isAiSpeaking || isListening) && (
          <>
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: s.outer,
                  height: s.outer,
                  border: `1px solid ${isListening ? "rgba(6,182,212,0.5)" : "rgba(124,58,237,0.5)"}`,
                }}
                initial={{ scale: 1, opacity: 0.8 }}
                animate={{ scale: 2.2 + i * 0.4, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5 + i * 0.3, repeat: Infinity, delay: i * 0.4, ease: "easeOut" }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Main orb */}
      <motion.div
        className="rounded-full relative overflow-hidden"
        style={{ width: s.outer, height: s.outer }}
        animate={{
          scale: isAiSpeaking ? [1, 1.06, 1, 1.04, 1] : isListening ? [1, 1.03, 1] : 1,
        }}
        transition={{ duration: isAiSpeaking ? 0.8 : 1.5, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Gradient background */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: isListening
              ? "radial-gradient(circle at 40% 35%, #06b6d4, #0e7490, #0a0a0f)"
              : "radial-gradient(circle at 40% 35%, #a78bfa, #7c3aed, #4c1d95, #0a0a0f)",
          }}
        />

        {/* Shimmer */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: "radial-gradient(ellipse at 30% 25%, rgba(255,255,255,0.25) 0%, transparent 55%)",
          }}
        />

        {/* Inner glow */}
        <div
          className="absolute rounded-full"
          style={{
            inset: "20%",
            background: isListening
              ? "radial-gradient(circle, rgba(6,182,212,0.6), transparent)"
              : "radial-gradient(circle, rgba(167,139,250,0.5), transparent)",
            filter: "blur(8px)",
          }}
        />

        {/* Speaking wave bars */}
        <AnimatePresence>
          {isAiSpeaking && (
            <div className="absolute inset-0 flex items-center justify-center gap-0.5">
              {[0.6, 1, 0.8, 1.2, 0.7, 1, 0.5].map((h, i) => (
                <motion.div
                  key={i}
                  className="rounded-full"
                  style={{
                    width: size === "xl" ? 4 : size === "lg" ? 3 : 2,
                    backgroundColor: "rgba(255,255,255,0.85)",
                  }}
                  animate={{ height: [4, h * (size === "xl" ? 28 : size === "lg" ? 18 : 10), 4] }}
                  transition={{ duration: 0.5 + Math.random() * 0.3, repeat: Infinity, delay: i * 0.08 }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Mic icon when listening */}
        <AnimatePresence>
          {isListening && !isAiSpeaking && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
            >
              <svg width={s.inner * 0.4} height={s.inner * 0.4} viewBox="0 0 24 24" fill="white">
                <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                <path d="M19 10v2a7 7 0 01-14 0v-2" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
                <line x1="12" y1="19" x2="12" y2="23" stroke="white" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="23" x2="16" y2="23" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
