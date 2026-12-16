"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

export default function ApprovalsPanel() {
  const { pendingApprovals, approveItem, addMessage } = useAppStore();

  const handleApprove = (id: string, title: string) => {
    approveItem(id);
    addMessage({
      id: Date.now().toString(),
      role: "ai",
      content: `"${title}" approved and executing. I'll update you with results within 24 hours.`,
      timestamp: new Date(),
      agent: "CEO Agent",
    });
  };

  const handleReject = (id: string) => {
    useAppStore.setState((s) => ({
      pendingApprovals: s.pendingApprovals.filter((a) => a.id !== id),
    }));
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider">Pending Approvals</h3>

      {pendingApprovals.length === 0 && (
        <div className="flex flex-col items-center justify-center h-40 text-center">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
            style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <p className="text-sm text-white/40">All caught up!</p>
          <p className="text-xs text-white/20 mt-1">No pending approvals right now.</p>
        </div>
      )}

      <AnimatePresence>
        {pendingApprovals.map((item) => (
          <motion.div key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20, height: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl p-4 space-y-3"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>

            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-semibold text-white/85">{item.title}</h4>
              <span className="text-[10px] px-2 py-1 rounded-full flex-shrink-0"
                style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.25)" }}>
                {item.agent}
              </span>
            </div>

            <p className="text-xs text-white/45 leading-relaxed">{item.description}</p>

            {/* Confidence + Impact */}
            <div className="flex gap-3">
              <div className="flex-1 p-2.5 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <div className="text-[10px] text-white/25 mb-1">Expected Impact</div>
                <div className="text-sm font-semibold text-green-400">{item.impact}</div>
              </div>
              <div className="flex-1 p-2.5 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <div className="text-[10px] text-white/25 mb-1.5">AI Confidence</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${item.confidence}%`, background: item.confidence > 80 ? "#10b981" : item.confidence > 60 ? "#f59e0b" : "#ef4444" }} />
                  </div>
                  <span className="text-xs font-semibold text-white/60">{item.confidence}%</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <button onClick={() => handleApprove(item.id, item.title)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}>
                Approve & Execute
              </button>
              <button onClick={() => handleReject(item.id)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:bg-white/5"
                style={{ border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" }}>
                Decline
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
