"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const SECTIONS = ["Profile", "AI Preferences", "Automation", "Notifications", "Integrations", "Billing", "Danger Zone"];

const VOICE_OPTIONS = [
  { id: "priya", label: "Priya", desc: "Warm & encouraging" },
  { id: "arjun", label: "Arjun", desc: "Direct & confident" },
  { id: "sam",   label: "Sam",   desc: "Calm & analytical" },
  { id: "maya",  label: "Maya",  desc: "Energetic & creative" },
  { id: "alex",  label: "Alex",  desc: "Professional & precise" },
];

const PLAN_FEATURES = [
  "All 20 AI agents",
  "Unlimited AI actions",
  "Voice interface",
  "Daily AI brief",
  "Full change journal + rollback",
  "WhatsApp + Email automation",
  "Image Studio (200 gen/mo)",
  "Multi-channel catalog sync",
];

const INTEGRATIONS = [
  { name: "Google Analytics", icon: "📊", status: "connected", store: "GA4-XXXXXXX" },
  { name: "Meta Commerce", icon: "📘", status: "connected", store: "234 products synced" },
  { name: "Google Merchant", icon: "🛒", status: "connected", store: "234 products synced" },
  { name: "Amazon India", icon: "📦", status: "connected", store: "187 products synced" },
  { name: "Flipkart", icon: "🛍️", status: "connected", store: "201 products synced" },
  { name: "WhatsApp Business", icon: "💬", status: "connected", store: "+91 98XXXXXXXX" },
  { name: "Razorpay", icon: "💳", status: "not_connected", store: "" },
  { name: "Klaviyo", icon: "📧", status: "not_connected", store: "" },
];

export default function Settings() {
  const { aiPersonality, selectedVoice } = useAppStore() as any;
  const [activeSection, setActiveSection] = useState("Profile");
  const [automationMode, setAutomationMode] = useState("collaborative");
  const [notifs, setNotifs] = useState({ push: true, email: true, whatsapp: false, daily_brief: true });
  const [savedSection, setSavedSection] = useState<string | null>(null);

  const save = (section: string) => {
    setSavedSection(section);
    setTimeout(() => setSavedSection(null), 2000);
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* Settings nav */}
      <div className="w-44 flex-shrink-0 border-r py-4 px-2 space-y-0.5" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        {SECTIONS.map(s => (
          <button key={s} onClick={() => setActiveSection(s)}
            className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all"
            style={{
              background: activeSection === s ? "rgba(124,58,237,0.15)" : "transparent",
              color: activeSection === s ? "#a78bfa" : s === "Danger Zone" ? "rgba(239,68,68,0.60)" : "rgba(255,255,255,0.45)",
              border: activeSection === s ? "1px solid rgba(124,58,237,0.25)" : "1px solid transparent",
            }}>
            {s}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <motion.div key={activeSection} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

          {activeSection === "Profile" && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-white/80 mb-4">Your Profile</h3>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>A</div>
                  <div>
                    <div className="text-sm font-semibold text-white/80">Arjun Sharma</div>
                    <div className="text-xs text-white/35">arjun@luxebags.in</div>
                    <button className="text-[11px] text-purple-400 mt-1">Change photo</button>
                  </div>
                </div>
                <div className="space-y-3">
                  {[["Full Name", "Arjun Sharma"], ["Email", "arjun@luxebags.in"], ["Phone", "+91 98XXXXXXXX"], ["Timezone", "Asia/Kolkata (IST)"], ["Language", "English"]].map(([label, value]) => (
                    <div key={label}>
                      <label className="text-[11px] text-white/35 mb-1 block">{label}</label>
                      <input defaultValue={value} className="w-full px-3 py-2.5 rounded-xl text-sm text-white/75 outline-none focus:ring-1"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", caretColor: "#a78bfa" }}
                        onFocus={e => e.target.style.borderColor = "rgba(124,58,237,0.5)"}
                        onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={() => save("Profile")} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>
                {savedSection === "Profile" ? "✓ Saved!" : "Save Changes"}
              </button>
            </div>
          )}

          {activeSection === "AI Preferences" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white/80 mb-1">AI Voice Personality</h3>
                <p className="text-[11px] text-white/35 mb-4">Choose how your AI communicates with you</p>
                <div className="grid grid-cols-1 gap-2">
                  {VOICE_OPTIONS.map(v => (
                    <label key={v.id} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                      <input type="radio" name="voice" defaultChecked={v.id === "arjun"} className="accent-purple-500" />
                      <div>
                        <div className="text-xs font-semibold text-white/75">{v.label}</div>
                        <div className="text-[10px] text-white/35">{v.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white/80 mb-1">Daily Brief Time</h3>
                <p className="text-[11px] text-white/35 mb-3">When should Pilot deliver your morning report?</p>
                <select className="px-3 py-2.5 rounded-xl text-sm text-white/75 outline-none w-full"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.75)" }}>
                  {["6:00 AM","7:00 AM","8:00 AM","9:00 AM","10:00 AM"].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white/80 mb-1">Brief Format</h3>
                <div className="space-y-2">
                  {[["Voice (spoken aloud)", "voice"], ["Text only", "text"], ["Both", "both"]].map(([l, v]) => (
                    <label key={v} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer glass" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                      <input type="radio" name="brief_format" defaultChecked={v === "both"} className="accent-purple-500" />
                      <span className="text-xs text-white/65">{l}</span>
                    </label>
                  ))}
                </div>
              </div>
              <button onClick={() => save("AI")} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>
                {savedSection === "AI" ? "✓ Saved!" : "Save Preferences"}
              </button>
            </div>
          )}

          {activeSection === "Automation" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white/80 mb-1">Automation Level</h3>
                <p className="text-[11px] text-white/35 mb-4">Control how much the AI can do without asking you first</p>
                {[
                  { id: "manual", label: "Manual", desc: "Every change requires your approval — nothing happens automatically", color: "#6b7280" },
                  { id: "collaborative", label: "Collaborative (Recommended)", desc: "Low-risk changes auto-execute; significant changes need approval", color: "#a78bfa" },
                  { id: "autopilot", label: "Autopilot", desc: "AI handles everything automatically — you review results, not decisions", color: "#10b981" },
                ].map(m => (
                  <label key={m.id} onClick={() => setAutomationMode(m.id)}
                    className="flex items-start gap-3 p-4 rounded-xl cursor-pointer mb-2 transition-all"
                    style={{ background: automationMode === m.id ? `${m.color}10` : "rgba(255,255,255,0.03)", border: `1px solid ${automationMode === m.id ? m.color + "40" : "rgba(255,255,255,0.07)"}` }}>
                    <input type="radio" name="automation" checked={automationMode === m.id} onChange={() => setAutomationMode(m.id)} className="accent-purple-500 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-white/80">{m.label}</div>
                      <div className="text-[10px] text-white/40 mt-0.5">{m.desc}</div>
                    </div>
                  </label>
                ))}
              </div>

              <div>
                <h3 className="text-sm font-bold text-white/80 mb-3">Auto-Execute Thresholds</h3>
                <div className="space-y-3">
                  {[["SEO optimisations", 85], ["Image alt text", 70], ["Meta descriptions", 80], ["Schema markup", 90]].map(([label, val]) => (
                    <div key={label as string} className="p-3 rounded-xl glass" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
                      <div className="flex justify-between mb-2">
                        <span className="text-xs text-white/65">{label}</span>
                        <span className="text-xs font-bold text-purple-400">{val}% confidence required</span>
                      </div>
                      <input type="range" min={60} max={100} defaultValue={val as number} className="w-full accent-purple-500" />
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={() => save("Auto")} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>
                {savedSection === "Auto" ? "✓ Saved!" : "Save Automation Settings"}
              </button>
            </div>
          )}

          {activeSection === "Notifications" && (
            <div className="space-y-5">
              <h3 className="text-sm font-bold text-white/80">Notification Preferences</h3>
              {[
                { key: "push", label: "Push Notifications", desc: "Approvals, alerts, daily brief" },
                { key: "email", label: "Email Digest", desc: "Weekly performance summary" },
                { key: "whatsapp", label: "WhatsApp Updates", desc: "Critical alerts on WhatsApp" },
                { key: "daily_brief", label: "Daily Brief", desc: "Morning performance summary" },
              ].map(n => (
                <div key={n.key} className="flex items-center justify-between p-4 rounded-2xl glass" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div>
                    <div className="text-xs font-semibold text-white/75">{n.label}</div>
                    <div className="text-[10px] text-white/35">{n.desc}</div>
                  </div>
                  <button onClick={() => setNotifs(prev => ({ ...prev, [n.key]: !prev[n.key as keyof typeof prev] }))}
                    className="w-10 h-5 rounded-full relative transition-all flex-shrink-0"
                    style={{ background: notifs[n.key as keyof typeof notifs] ? "linear-gradient(135deg,#7c3aed,#4c1d95)" : "rgba(255,255,255,0.12)" }}>
                    <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all"
                      style={{ left: notifs[n.key as keyof typeof notifs] ? "calc(100% - 18px)" : "2px" }} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeSection === "Integrations" && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white/80 mb-1">Connected Services</h3>
              {INTEGRATIONS.map(int => (
                <div key={int.name} className="flex items-center gap-3 p-4 rounded-2xl glass" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
                  <span className="text-xl">{int.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-white/80">{int.name}</div>
                    {int.store && <div className="text-[10px] text-white/30 truncate">{int.store}</div>}
                  </div>
                  {int.status === "connected" ? (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-[10px] text-green-400"><div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />Connected</div>
                      <button className="text-[10px] text-white/25 hover:text-white/50 transition-colors">Disconnect</button>
                    </div>
                  ) : (
                    <button className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-purple-400" style={{ border: "1px solid rgba(124,58,237,0.30)", background: "rgba(124,58,237,0.08)" }}>Connect</button>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeSection === "Billing" && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl" style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.25)" }}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[10px] text-purple-400 font-semibold uppercase tracking-wider mb-1">Current Plan</div>
                    <div className="text-2xl font-bold text-white/90">Growth</div>
                    <div className="text-xs text-white/35 mt-1">$149 / month · Renews Aug 7, 2026</div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl text-[11px] font-bold" style={{ background: "rgba(16,185,129,0.15)", color: "#10b981" }}>Active</div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {PLAN_FEATURES.slice(0, 6).map(f => (
                    <div key={f} className="flex items-center gap-1.5 text-[10px] text-white/50"><span className="text-green-400">✓</span>{f}</div>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#4c1d95)" }}>Upgrade to Agency</button>
                <button className="px-5 py-2.5 rounded-xl text-sm text-white/40" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>View Invoices</button>
              </div>
            </div>
          )}

          {activeSection === "Danger Zone" && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-red-400">Danger Zone</h3>
              <p className="text-[11px] text-white/35">These actions are irreversible. Please be certain before proceeding.</p>
              {[
                { label: "Pause AI Autopilot", desc: "All agents stop. Your store continues running but nothing changes automatically.", btn: "Pause AI", color: "#f59e0b" },
                { label: "Reset AI Memory", desc: "Deletes all learned preferences, patterns, and brand memory. AI starts fresh.", btn: "Reset Memory", color: "#ef4444" },
                { label: "Disconnect All Channels", desc: "Removes all marketplace channel integrations. AI sync stops immediately.", btn: "Disconnect", color: "#ef4444" },
                { label: "Delete Account", desc: "Permanently deletes your account, all data, and cancels your subscription.", btn: "Delete Account", color: "#ef4444" },
              ].map(d => (
                <div key={d.label} className="flex items-center justify-between p-4 rounded-2xl" style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.15)" }}>
                  <div>
                    <div className="text-xs font-semibold text-white/75">{d.label}</div>
                    <div className="text-[10px] text-white/35 mt-0.5 max-w-xs">{d.desc}</div>
                  </div>
                  <button className="px-3 py-1.5 rounded-lg text-[11px] font-semibold flex-shrink-0 ml-4"
                    style={{ color: d.color, border: `1px solid ${d.color}40`, background: `${d.color}10` }}>
                    {d.btn}
                  </button>
                </div>
              ))}
            </div>
          )}

        </motion.div>
      </div>
    </div>
  );
}
