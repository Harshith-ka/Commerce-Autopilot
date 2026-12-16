"use client";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";
import AIOrb from "@/components/orb/AIOrb";

export default function WelcomeScreen() {
  const { setView } = useAppStore();

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background aurora */}
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse at 20% 50%, rgba(124,58,237,0.12) 0%, transparent 60%), radial-gradient(ellipse at 80% 30%, rgba(6,182,212,0.08) 0%, transparent 50%), radial-gradient(ellipse at 60% 80%, rgba(139,92,246,0.06) 0%, transparent 50%)"
        }} />
      </div>

      {/* Grid */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }}
      />

      <div className="relative z-10 flex flex-col items-center gap-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="animate-float"
        >
          <AIOrb size="xl" />
        </motion.div>

        <motion.div
          className="text-center flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
        >
          <h1 className="text-5xl font-bold tracking-tight">
            <span className="gradient-text">CommercePilot</span>
          </h1>
          <p className="text-xl text-white/40 font-light tracking-wide">
            Your AI Employee That Runs Your Store.
          </p>
        </motion.div>

        <motion.div
          className="flex flex-col items-center gap-3 w-72"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <button
            onClick={() => setView("onboarding")}
            className="w-full py-3.5 rounded-2xl font-semibold text-white transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}
          >
            Get Started
          </button>
          <button
            onClick={() => setView("dashboard")}
            className="w-full py-3.5 rounded-2xl font-medium text-white/60 transition-all duration-200 hover:text-white/90 glass"
          >
            Sign In
          </button>
          <button
            onClick={() => setView("dashboard")}
            className="text-sm text-white/30 hover:text-white/50 transition-colors"
          >
            Skip to Dashboard →
          </button>
        </motion.div>

        <motion.div
          className="flex gap-6 text-xs text-white/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          {["Voice AI", "20+ Agents", "Zero-Click Automation", "Real-Time Analytics"].map((p) => (
            <span key={p}>{p}</span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
