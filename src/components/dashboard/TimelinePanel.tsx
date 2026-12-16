"use client";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

const STATUS_COLORS = {
  completed: "#10b981",
  approved: "#06b6d4",
  pending: "#f59e0b",
  rejected: "#ef4444",
};

const AGENT_COLORS: Record<string, string> = {
  "SEO Agent": "#10b981",
  "WhatsApp Agent": "#25d366",
  "Design Agent": "#7c3aed",
  "Pricing Agent": "#f59e0b",
  "Email Agent": "#06b6d4",
  "Analytics Agent": "#a855f7",
  "Blog Agent": "#f97316",
};

export default function TimelinePanel() {
  const { timeline } = useAppStore();

  return (
    <div className="h-full overflow-y-auto p-4">
      <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-4">AI Action Timeline</h3>
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-3 top-0 bottom-0 w-px" style={{ background: "rgba(255,255,255,0.06)" }} />

        <div className="space-y-4 pl-8">
          {timeline.map((item, i) => (
            <motion.div key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="relative">
              {/* Dot */}
              <div className="absolute -left-[26px] top-2 w-3 h-3 rounded-full border-2 flex items-center justify-center"
                style={{
                  borderColor: STATUS_COLORS[item.status],
                  background: `${STATUS_COLORS[item.status]}20`,
                }}>
                <div className="w-1 h-1 rounded-full" style={{ background: STATUS_COLORS[item.status] }} />
              </div>

              <div className="p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-white/75 font-medium leading-snug">{item.action}</p>
                  <span className="text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 capitalize"
                    style={{ background: `${STATUS_COLORS[item.status]}15`, color: STATUS_COLORS[item.status], border: `1px solid ${STATUS_COLORS[item.status]}30` }}>
                    {item.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                    style={{ background: `${AGENT_COLORS[item.agent] ?? "#7c3aed"}15`, color: AGENT_COLORS[item.agent] ?? "#a78bfa" }}>
                    {item.agent}
                  </span>
                  {item.impact && (
                    <span className="text-[10px] text-white/30">{item.impact}</span>
                  )}
                  <span className="text-[10px] text-white/20 ml-auto">
                    {item.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
