"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

export default function AuthScreen({ onDone }: { onDone: () => void }) {
  const { setConnectedStore } = useAppStore();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email || !password || (mode === "register" && !name)) {
      setError("Please fill all fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }

      // Persist storeId for API calls
      if (data.storeId) {
        localStorage.setItem("storeId", data.storeId);
        setConnectedStore(data.user?.name?.split(" ")[0] + "'s Store" || "My Store");

        // Seed demo data for new registrations
        if (mode === "register") {
          await fetch(`/api/store/${data.storeId}/seed`, { method: "POST" });
        }
      }
      onDone();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050508] px-4">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(circle at 50% 30%, rgba(99,102,241,0.12) 0%, transparent 60%)" }} />

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm relative z-10">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <p className="text-base font-bold text-white">CommercePilot</p>
            <p className="text-[10px] font-mono text-white/30 tracking-widest uppercase">Autonomous Commerce OS</p>
          </div>
        </div>

        <div className="p-7 rounded-3xl" style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <h2 className="text-xl font-bold text-white mb-1">
            {mode === "register" ? "Create your store" : "Welcome back"}
          </h2>
          <p className="text-xs text-white/40 mb-6">
            {mode === "register" ? "Start selling with AI in under 60 seconds." : "Sign in to your CommercePilot account."}
          </p>

          <div className="space-y-3">
            {mode === "register" && (
              <div>
                <label className="text-xs font-semibold text-white/50 mb-1.5 block">Your name</label>
                <input value={name} onChange={e => setName(e.target.value)}
                  placeholder="Priya Sharma"
                  className="w-full px-4 py-3 rounded-2xl text-sm text-white outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                  onFocus={e => (e.target.style.borderColor = "rgba(99,102,241,0.5)")}
                  onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
                />
              </div>
            )}
            <div>
              <label className="text-xs font-semibold text-white/50 mb-1.5 block">Email</label>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-2xl text-sm text-white outline-none transition-all"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                onFocus={e => (e.target.style.borderColor = "rgba(99,102,241,0.5)")}
                onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-white/50 mb-1.5 block">Password</label>
              <input value={password} onChange={e => setPassword(e.target.value)} type="password"
                placeholder="••••••••"
                onKeyDown={e => e.key === "Enter" && submit()}
                className="w-full px-4 py-3 rounded-2xl text-sm text-white outline-none transition-all"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                onFocus={e => (e.target.style.borderColor = "rgba(99,102,241,0.5)")}
                onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
              />
            </div>
          </div>

          {error && (
            <p className="mt-3 text-xs text-red-400 px-3 py-2 rounded-xl" style={{ background: "rgba(239,68,68,0.08)" }}>{error}</p>
          )}

          <button onClick={submit} disabled={loading}
            className="w-full mt-5 py-3.5 rounded-2xl font-mono text-sm font-bold tracking-wider text-white transition-all"
            style={{ background: loading ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#6366f1,#4f46e5)", opacity: loading ? 0.7 : 1 }}>
            {loading ? "Please wait…" : mode === "register" ? "CREATE STORE & LAUNCH →" : "SIGN IN →"}
          </button>

          <p className="text-center text-xs text-white/30 mt-4">
            {mode === "register" ? "Already have an account?" : "New here?"}{" "}
            <button onClick={() => { setMode(mode === "register" ? "login" : "register"); setError(""); }}
              className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">
              {mode === "register" ? "Sign in" : "Create account"}
            </button>
          </p>
        </div>

        <p className="text-center text-[10px] text-white/20 mt-5 font-mono">
          DEMO MODE · API KEY REQUIRED FOR AI FEATURES
        </p>
      </motion.div>
    </div>
  );
}
