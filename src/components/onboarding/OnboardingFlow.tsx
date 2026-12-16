"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";
import AIOrb from "@/components/orb/AIOrb";

const VOICES = ["Male", "Female", "Warm", "Calm", "Energetic"];
const PERSONALITIES = [
  { id: "Friendly", desc: "Casual, supportive, encouraging" },
  { id: "Professional", desc: "Precise, formal, data-driven" },
  { id: "Growth Coach", desc: "Motivating, strategic, ambitious" },
  { id: "Data Expert", desc: "Analytical, detailed, evidence-based" },
];
const GOALS = ["Increase Revenue", "Save Time", "Improve SEO", "Improve Conversion", "Increase Repeat Customers"];
const SERVICES = ["Google Analytics", "Meta Ads", "Google Merchant", "WhatsApp", "Email", "Payments"];
const AI_LEARNING_STEPS = [
  "Reading products...",
  "Understanding customers...",
  "Learning your branding...",
  "Analysing orders...",
  "Building strategy...",
  "Ready!",
];

export default function OnboardingFlow() {
  const { onboardingStep, nextOnboardingStep, userName, setUserName, selectedVoice, setSelectedVoice, aiPersonality, setAiPersonality, businessGoals, toggleGoal, setConnectedStore } = useAppStore();
  const [nameInput, setNameInput] = useState("");
  const [storeInput, setStoreInput] = useState("");
  const [learningIdx, setLearningIdx] = useState(0);
  const [connectedServices, setConnectedServices] = useState<string[]>([]);

  const handleNameSubmit = () => {
    if (nameInput.trim()) {
      setUserName(nameInput.trim());
      nextOnboardingStep();
    }
  };

  const startLearning = () => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setLearningIdx(i);
      if (i >= AI_LEARNING_STEPS.length - 1) {
        clearInterval(interval);
        setTimeout(nextOnboardingStep, 800);
      }
    }, 700);
  };

  const toggleService = (s: string) =>
    setConnectedServices((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);

  const stepContent = () => {
    switch (onboardingStep) {
      case 0:
        return (
          <Step title="What should I call you?" subtitle="I'll personalise everything for you.">
            <div className="flex flex-col items-center gap-4 w-full max-w-xs">
              <input
                autoFocus
                type="text"
                placeholder="Your name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleNameSubmit()}
                className="w-full px-5 py-3.5 rounded-2xl glass text-white placeholder-white/25 text-center text-lg outline-none focus:border-purple-500/50 transition-all"
              />
              <button onClick={handleNameSubmit} disabled={!nameInput.trim()}
                className="w-full py-3.5 rounded-2xl font-semibold text-white disabled:opacity-30 transition-all"
                style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}>
                Continue
              </button>
            </div>
          </Step>
        );

      case 1:
        return (
          <Step title={`Nice to meet you, ${userName}! 👋`} subtitle="Choose a voice for your AI assistant.">
            <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
              {VOICES.map((v) => (
                <button key={v}
                  onClick={() => setSelectedVoice(v)}
                  className="py-3 rounded-2xl text-sm font-medium transition-all"
                  style={{
                    background: selectedVoice === v ? "linear-gradient(135deg, #7c3aed, #6d28d9)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${selectedVoice === v ? "#7c3aed" : "rgba(255,255,255,0.08)"}`,
                    color: selectedVoice === v ? "white" : "rgba(255,255,255,0.5)",
                  }}>
                  {v}
                </button>
              ))}
            </div>
            <NextBtn onClick={nextOnboardingStep} />
          </Step>
        );

      case 2:
        return (
          <Step title="Choose AI Personality" subtitle="How should your AI communicate with you?">
            <div className="flex flex-col gap-3 w-full max-w-sm">
              {PERSONALITIES.map((p) => (
                <button key={p.id}
                  onClick={() => setAiPersonality(p.id)}
                  className="flex flex-col items-start px-5 py-4 rounded-2xl text-left transition-all"
                  style={{
                    background: aiPersonality === p.id ? "rgba(124,58,237,0.15)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${aiPersonality === p.id ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.06)"}`,
                  }}>
                  <span className="font-semibold text-white/90">{p.id}</span>
                  <span className="text-xs text-white/40 mt-0.5">{p.desc}</span>
                </button>
              ))}
            </div>
            <NextBtn onClick={nextOnboardingStep} />
          </Step>
        );

      case 3:
        return (
          <Step title="What are your goals?" subtitle="Select all that apply. I'll optimise for these.">
            <div className="flex flex-wrap gap-2.5 justify-center max-w-sm">
              {GOALS.map((g) => (
                <button key={g} onClick={() => toggleGoal(g)}
                  className="px-4 py-2.5 rounded-full text-sm font-medium transition-all"
                  style={{
                    background: businessGoals.includes(g) ? "linear-gradient(135deg, #7c3aed, #06b6d4)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${businessGoals.includes(g) ? "transparent" : "rgba(255,255,255,0.08)"}`,
                    color: businessGoals.includes(g) ? "white" : "rgba(255,255,255,0.5)",
                  }}>
                  {g}
                </button>
              ))}
            </div>
            <NextBtn onClick={nextOnboardingStep} disabled={businessGoals.length === 0} />
          </Step>
        );

      case 4:
        return (
          <Step title="What's your store called?" subtitle="I'll use this as your brand identity across all 20 agents.">
            <div className="flex flex-col items-center gap-4 w-full max-w-xs">
              <input
                autoFocus
                type="text"
                placeholder="e.g. OrganicHub, Luxe Bags…"
                value={storeInput}
                onChange={(e) => setStoreInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && storeInput.trim()) { setConnectedStore(storeInput.trim()); nextOnboardingStep(); } }}
                className="w-full px-5 py-3.5 rounded-2xl glass text-white placeholder-white/25 text-center text-base outline-none transition-all"
              />
              <button onClick={() => { if (storeInput.trim()) { setConnectedStore(storeInput.trim()); nextOnboardingStep(); } }}
                disabled={!storeInput.trim()}
                className="w-full py-3.5 rounded-2xl font-semibold text-white disabled:opacity-30 transition-all"
                style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}>
                Continue
              </button>
            </div>
          </Step>
        );

      case 5:
        return (
          <Step title="Connect your services" subtitle="I'll automate marketing, support, and more.">
            <div className="flex flex-wrap gap-2.5 justify-center max-w-sm">
              {SERVICES.map((s) => (
                <button key={s} onClick={() => toggleService(s)}
                  className="px-4 py-2.5 rounded-full text-sm font-medium transition-all"
                  style={{
                    background: connectedServices.includes(s) ? "rgba(6,182,212,0.15)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${connectedServices.includes(s) ? "rgba(6,182,212,0.4)" : "rgba(255,255,255,0.08)"}`,
                    color: connectedServices.includes(s) ? "#06b6d4" : "rgba(255,255,255,0.5)",
                  }}>
                  {s}
                </button>
              ))}
            </div>
            <NextBtn onClick={() => { nextOnboardingStep(); startLearning(); }} label="Continue" />
          </Step>
        );

      case 6:
        return (
          <Step title="AI is learning your business" subtitle="This takes just a moment.">
            <div className="flex flex-col items-center gap-6 w-full max-w-xs">
              <div className="w-full rounded-2xl glass overflow-hidden p-1">
                <div className="h-1 rounded-full bg-gradient-to-r from-purple-600 to-cyan-400 transition-all duration-700"
                  style={{ width: `${((learningIdx + 1) / AI_LEARNING_STEPS.length) * 100}%` }} />
              </div>
              <div className="flex flex-col gap-2 w-full">
                {AI_LEARNING_STEPS.map((step, i) => (
                  <motion.div key={step}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: i <= learningIdx ? 1 : 0.2, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-3 text-sm">
                    <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: i <= learningIdx ? "rgba(124,58,237,0.3)" : "rgba(255,255,255,0.05)", border: `1px solid ${i <= learningIdx ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.1)"}` }}>
                      {i < learningIdx && <svg width="8" height="8" viewBox="0 0 8 8"><path d="M1 4l2 2 4-3" stroke="#7c3aed" strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>}
                      {i === learningIdx && <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#7c3aed" }} />}
                    </div>
                    <span style={{ color: i <= learningIdx ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.2)" }}>{step}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </Step>
        );

      default:
        return null;
    }
  };

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse at 30% 50%, rgba(124,58,237,0.1) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(6,182,212,0.07) 0%, transparent 50%)"
      }} />

      {/* Progress dots */}
      <div className="absolute top-8 flex gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-full transition-all duration-300"
            style={{ background: i <= onboardingStep ? "#7c3aed" : "rgba(255,255,255,0.15)", width: i === onboardingStep ? 24 : 6 }} />
        ))}
      </div>

      {/* Orb */}
      <div className="mb-8">
        <AIOrb size="md" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={onboardingStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.35 }}
          className="w-full flex flex-col items-center">
          {stepContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Step({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-6 px-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white/90">{title}</h2>
        <p className="text-sm text-white/40 mt-1.5">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function NextBtn({ onClick, label = "Next →", disabled = false }: { onClick: () => void; label?: string; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="mt-2 px-8 py-3 rounded-2xl font-semibold text-white disabled:opacity-30 transition-all hover:scale-105 active:scale-95"
      style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}>
      {label}
    </button>
  );
}
