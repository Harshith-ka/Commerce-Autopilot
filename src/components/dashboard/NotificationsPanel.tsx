"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

const TYPE_COLORS = {
  success: "#10b981",
  warning: "#f59e0b",
  info: "#06b6d4",
  danger: "#ef4444",
};

const TYPE_ICONS = {
  success: "↑",
  warning: "⚠",
  info: "ℹ",
  danger: "✕",
};

export default function NotificationsPanel() {
  const { notifications, dismissNotification } = useAppStore();

  return (
    <div className="h-full overflow-y-auto p-4 space-y-3">
      <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider">Alerts & Notifications</h3>

      {notifications.length === 0 && (
        <div className="flex flex-col items-center justify-center h-40 text-center">
          <p className="text-sm text-white/40">No alerts right now</p>
          <p className="text-xs text-white/20 mt-1">I'll notify you of important events.</p>
        </div>
      )}

      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div key={n.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.3 }}
            className="relative p-4 rounded-2xl"
            style={{ background: `${TYPE_COLORS[n.type]}08`, border: `1px solid ${TYPE_COLORS[n.type]}20` }}>
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 text-sm"
                style={{ background: `${TYPE_COLORS[n.type]}15`, color: TYPE_COLORS[n.type] }}>
                {TYPE_ICONS[n.type]}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold" style={{ color: TYPE_COLORS[n.type] }}>{n.title}</h4>
                <p className="text-xs text-white/45 mt-0.5 leading-relaxed">{n.body}</p>
                <div className="text-[10px] text-white/20 mt-1.5">
                  {n.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
              <button onClick={() => dismissNotification(n.id)}
                className="text-white/20 hover:text-white/60 transition-colors flex-shrink-0">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
