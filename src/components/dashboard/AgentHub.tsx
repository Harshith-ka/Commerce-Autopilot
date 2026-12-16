"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const AGENTS = [
  { id: "CEO Agent", icon: "👑", desc: "Orchestrates all agents, daily brief, strategy", color: "#7c3aed", status: "active" as const, tasks: 3 },
  { id: "SEO Agent", icon: "🔍", desc: "Optimises products, meta tags, schema, content", color: "#10b981", status: "active" as const, tasks: 24 },
  { id: "Design Agent", icon: "🎨", desc: "Homepage, product pages, banners, UI changes", color: "#a855f7", status: "pending" as const, tasks: 1 },
  { id: "Analytics Agent", icon: "📊", desc: "Revenue insights, cohort analysis, predictions", color: "#06b6d4", status: "active" as const, tasks: 0 },
  { id: "Pricing Agent", icon: "💰", desc: "Dynamic pricing, competitor monitoring, margins", color: "#f59e0b", status: "active" as const, tasks: 12 },
  { id: "WhatsApp Agent", icon: "💬", desc: "Cart recovery, COD confirm, order updates", color: "#25d366", status: "active" as const, tasks: 47 },
  { id: "Email Agent", icon: "📧", desc: "Campaigns, win-backs, newsletters, sequences", color: "#06b6d4", status: "idle" as const, tasks: 0 },
  { id: "Blog Agent", icon: "✍️", desc: "Buying guides, comparisons, SEO content", color: "#f97316", status: "idle" as const, tasks: 0 },
  { id: "Inventory Agent", icon: "📦", desc: "Stock alerts, demand prediction, reorders", color: "#84cc16", status: "active" as const, tasks: 2 },
  { id: "Catalog Agent", icon: "🗂️", desc: "Sync to Meta, Google, Amazon, Flipkart", color: "#ec4899", status: "active" as const, tasks: 234 },
  { id: "Advertising Agent", icon: "📣", desc: "Google Ads, Meta Ads, campaign optimisation", color: "#3b82f6", status: "idle" as const, tasks: 0 },
  { id: "Support Agent", icon: "🎧", desc: "Customer queries, returns, FAQ automation", color: "#8b5cf6", status: "idle" as const, tasks: 0 },
];

const STATUS_COLORS = { active: "#10b981", pending: "#f59e0b", idle: "#4b5563" };
const STATUS_LABELS = { active: "Running", pending: "Pending Approval", idle: "On Standby" };

export default function AgentHub() {
  const { setActiveAgent, addMessage } = useAppStore();
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);

  const activate = (agentId: string) => {
    setActiveAgent(agentId);
    setSelectedAgent(agentId);
    addMessage({
      id: Date.now().toString(),
      role: "ai",
      content: `${agentId} activated. I'm now running a full analysis for you. I'll report back with findings and recommended actions.`,
      timestamp: new Date(),
      agent: agentId,
    });
  };

  return (
    <div className="h-full overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-white/80">Specialist AI Agents</h3>
          <p className="text-xs text-white/30 mt-0.5">{AGENTS.filter(a => a.status === "active").length} active · {AGENTS.filter(a => a.status === "idle").length} on standby</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl"
          style={{ background: "rgba(16,185,129,0.1)", color: "#10b981", border: "1px solid rgba(16,185,129,0.2)" }}>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#10b981" }} />
          Multi-Agent Active
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {AGENTS.map((agent, i) => (
          <motion.button
            key={agent.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => activate(agent.id)}
            className="text-left p-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: selectedAgent === agent.id ? `${agent.color}12` : "rgba(255,255,255,0.03)",
              border: `1px solid ${selectedAgent === agent.id ? `${agent.color}40` : "rgba(255,255,255,0.06)"}`,
            }}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">{agent.icon}</span>
                <div>
                  <div className="text-xs font-semibold text-white/80">{agent.id}</div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: STATUS_COLORS[agent.status] }} />
                    <span className="text-[9px]" style={{ color: STATUS_COLORS[agent.status] }}>{STATUS_LABELS[agent.status]}</span>
                  </div>
                </div>
              </div>
              {agent.tasks > 0 && (
                <div className="text-[9px] px-1.5 py-0.5 rounded-full font-bold"
                  style={{ background: `${agent.color}20`, color: agent.color }}>
                  {agent.tasks}
                </div>
              )}
            </div>
            <p className="text-[10px] text-white/30 leading-relaxed">{agent.desc}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
