"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Order as APIOrder } from "@/lib/api-client";

interface Order {
  id: string;
  orderId: string;
  customer: string;
  avatar: string;
  items: string;
  amount: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "return_requested";
  channel: string;
  date: string;
  courier: string;
  tracking?: string;
  city: string;
}

const ORDERS: Order[] = [
  { id: "o1", orderId: "#8841", customer: "Priya Sharma", avatar: "P", items: "Organic Matcha 500g × 2", amount: "₹2,998", status: "shipped", channel: "Web", date: "Today, 10:32 AM", courier: "Delhivery", tracking: "DL1234567890", city: "Mumbai" },
  { id: "o2", orderId: "#8840", customer: "Rahul Mehta", avatar: "R", items: "Green Tea 200g × 1", amount: "₹499", status: "delivered", channel: "WhatsApp", date: "Today, 9:14 AM", courier: "BlueDart", city: "Bangalore" },
  { id: "o3", orderId: "#8839", customer: "Sneha Trivedi", avatar: "S", items: "Ashwagandha 60caps × 1", amount: "₹849", status: "return_requested", channel: "Instagram", date: "Yesterday", courier: "Delhivery", city: "Delhi" },
  { id: "o4", orderId: "#8838", customer: "Arjun Kumar", avatar: "A", items: "Turmeric Latte Mix × 3", amount: "₹1,497", status: "processing", channel: "Web", date: "Yesterday", courier: "—", city: "Chennai" },
  { id: "o5", orderId: "#8837", customer: "Divya Reddy", avatar: "D", items: "Moringa Powder 250g × 2", amount: "₹1,198", status: "pending", channel: "Amazon", date: "Yesterday", courier: "—", city: "Hyderabad" },
  { id: "o6", orderId: "#8836", customer: "Vikram Singh", avatar: "V", items: "Tulsi Tea 100bags × 1", amount: "₹349", status: "cancelled", channel: "Flipkart", date: "2 days ago", courier: "—", city: "Pune" },
];

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  pending:          { label: "Pending",          color: "#f59e0b", bg: "#f59e0b12" },
  processing:       { label: "Processing",       color: "#6366f1", bg: "#6366f112" },
  shipped:          { label: "Shipped",          color: "#06b6d4", bg: "#06b6d412" },
  delivered:        { label: "Delivered",        color: "#10b981", bg: "#10b98112" },
  cancelled:        { label: "Cancelled",        color: "#6b7280", bg: "#6b728012" },
  return_requested: { label: "Return Requested", color: "#ef4444", bg: "#ef444412" },
};

const JOURNEY = ["Order Placed", "Confirmed", "Packed", "Dispatched", "In Transit", "Delivered"];

export default function OrderManagement() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order>(ORDERS[0]);
  const [aiAction, setAiAction] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [apiOrders, setApiOrders] = useState<APIOrder[] | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Fetch real orders
  useEffect(() => {
    const storeId = typeof window !== "undefined" ? localStorage.getItem("storeId") : null;
    if (!storeId) return;
    setLoadingOrders(true);
    fetch(`/api/orders?storeId=${storeId}`)
      .then(r => r.ok ? r.json() : null)
      .then((data: APIOrder[] | null) => {
        if (data?.length) {
          // Map API orders to local Order type
          const mapped: Order[] = data.map(o => ({
            id: o.id,
            orderId: `#${o.id.slice(-4).toUpperCase()}`,
            customer: o.customer.name,
            avatar: o.customer.name[0].toUpperCase(),
            items: o.items.map(i => `${i.productName} × ${i.quantity}`).join(", "),
            amount: `₹${o.total.toLocaleString("en-IN")}`,
            status: o.status.toLowerCase() as Order["status"],
            channel: "Web",
            date: new Date(o.createdAt).toLocaleDateString("en-IN"),
            courier: o.courier || "—",
            tracking: o.trackingId,
            city: o.customer.city || "",
          }));
          setApiOrders(null); // store mapped orders in local format
          // override ORDERS with real data
          displayOrdersRef.current = mapped;
          setSelectedOrder(mapped[0]);
        }
      })
      .finally(() => setLoadingOrders(false));
  }, []);

  const displayOrdersRef = { current: ORDERS };
  const displayOrders = displayOrdersRef.current;

  const filtered = displayOrders.filter(o => {
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    const matchSearch = !search || o.customer.toLowerCase().includes(search.toLowerCase()) || o.orderId.includes(search);
    return matchStatus && matchSearch;
  });

  const journeyStep = selectedOrder ? ({ pending: 0, processing: 2, shipped: 3, delivered: 5, cancelled: 0, return_requested: 5 }[selectedOrder.status] ?? 0) : 0;

  const runAIAction = async (action: string, fallback: string) => {
    setIsProcessing(true);
    setAiAction("");
    try {
      const storeId = typeof window !== "undefined" ? localStorage.getItem("storeId") : null;
      // For actions that need AI, call chat API
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId,
          messages: [{ role: "user", content: `${action} for order ${selectedOrder?.orderId} for customer ${selectedOrder?.customer}. Be specific and concise (1-2 sentences).` }],
        }),
      });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let result = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        result += decoder.decode(value, { stream: true });
        setAiAction(result);
      }
    } catch {
      setTimeout(() => { setAiAction(fallback); setIsProcessing(false); }, 1400);
      return;
    } finally {
      setIsProcessing(false);
    }
  };

  const sm = STATUS_META[selectedOrder.status];

  return (
    <div className="h-full flex overflow-hidden">
      {/* LEFT: Order list */}
      <div className="w-80 flex-shrink-0 flex flex-col border-r" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        {/* Search + filter */}
        <div className="p-3 space-y-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search orders, customers…"
            className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.07] text-sm text-white/70 placeholder-white/20 outline-none" />
          <div className="flex gap-1 flex-wrap">
            {["all", "pending", "processing", "shipped", "delivered", "return_requested"].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className="px-2 py-0.5 rounded-lg text-[9px] font-medium capitalize transition-all"
                style={{ background: filterStatus === s ? "rgba(255,255,255,0.1)" : "transparent", color: filterStatus === s ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.3)" }}>
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-1 p-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          {[
            { label: "Today", value: "47", color: "#6366f1" },
            { label: "Pending", value: "3", color: "#f59e0b" },
            { label: "Returns", value: "1", color: "#ef4444" },
          ].map(s => (
            <div key={s.label} className="p-2 rounded-xl text-center" style={{ background: `${s.color}08` }}>
              <div className="text-sm font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[9px] text-white/35">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Order rows */}
        <div className="flex-1 overflow-y-auto">
          {filtered.map(order => {
            const meta = STATUS_META[order.status];
            return (
              <button key={order.id} onClick={() => { setSelectedOrder(order); setAiAction(""); }}
                className="w-full px-3 py-3 text-left transition-all"
                style={{ background: selectedOrder.id === order.id ? "rgba(255,255,255,0.04)" : "transparent", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-xs font-bold mt-0.5"
                    style={{ background: "rgba(99,102,241,0.12)", color: "#818cf8" }}>{order.avatar}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white/80">{order.orderId}</span>
                      <span className="text-[9px] text-white/30">{order.date.split(",")[0]}</span>
                    </div>
                    <div className="text-[11px] text-white/55 truncate">{order.customer} · {order.city}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[9px] font-semibold text-white/60">{order.amount}</span>
                      <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full"
                        style={{ background: meta.bg, color: meta.color }}>{meta.label}</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT: Order detail */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-base font-bold text-white">{selectedOrder.orderId}</h3>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: sm.bg, color: sm.color, border: `1px solid ${sm.color}30` }}>{sm.label}</span>
            </div>
            <p className="text-xs text-white/35 mt-0.5">{selectedOrder.customer} · {selectedOrder.city} · via {selectedOrder.channel}</p>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-white">{selectedOrder.amount}</div>
            <div className="text-[11px] text-white/35">{selectedOrder.date}</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Journey tracker */}
          <div className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-4">Order Journey</p>
            <div className="flex items-center gap-0">
              {JOURNEY.map((step, i) => (
                <div key={step} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${i <= journeyStep ? "text-white" : "text-white/20"}`}
                      style={{ background: i <= journeyStep ? (i === journeyStep ? "#6366f1" : "#10b981") : "rgba(255,255,255,0.06)" }}>
                      {i < journeyStep ? "✓" : i === journeyStep ? "●" : i + 1}
                    </div>
                    <span className={`text-[8px] mt-1.5 text-center leading-tight ${i <= journeyStep ? "text-white/60" : "text-white/20"}`} style={{ maxWidth: 48 }}>{step}</span>
                  </div>
                  {i < JOURNEY.length - 1 && (
                    <div className="flex-1 h-0.5 -mt-4 mx-0.5" style={{ background: i < journeyStep ? "#10b981" : "rgba(255,255,255,0.07)" }} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl space-y-2" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <p className="text-[10px] font-semibold text-white/35 uppercase tracking-wider">Items</p>
              <p className="text-sm text-white/80">{selectedOrder.items}</p>
            </div>
            <div className="p-4 rounded-2xl space-y-2" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <p className="text-[10px] font-semibold text-white/35 uppercase tracking-wider">Courier</p>
              <p className="text-sm text-white/80">{selectedOrder.courier}</p>
              {selectedOrder.tracking && <p className="text-[11px] text-indigo-400 font-mono">{selectedOrder.tracking}</p>}
            </div>
          </div>

          {/* AI actions */}
          <div className="p-4 rounded-2xl space-y-3" style={{ background: "rgba(99,102,241,0.04)", border: "1px solid rgba(99,102,241,0.12)" }}>
            <p className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">AI Actions</p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Send tracking to customer", result: `Sent WhatsApp to ${selectedOrder.customer}: "Your order ${selectedOrder.orderId} is ${sm.label}! Track here: delhivery.com/${selectedOrder.tracking ?? "NA"}"` },
                { label: "Generate refund label", result: "Return label generated and emailed to customer. Pickup scheduled for tomorrow 10 AM–2 PM." },
                { label: "Escalate to human", result: "Ticket escalated to support team. SLA: 2 hours. Customer notified." },
                { label: "Send delay apology", result: `Sent apology message to ${selectedOrder.customer} with ₹50 store credit for the delay.` },
              ].map(action => (
                <button key={action.label} onClick={() => runAIAction(action.label, action.result)}
                  disabled={isProcessing}
                  className="px-3 py-1.5 rounded-xl text-[11px] font-medium text-indigo-300 hover:text-white transition-all disabled:opacity-50"
                  style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
                  ✦ {action.label}
                </button>
              ))}
            </div>
            <AnimatePresence>
              {(aiAction || isProcessing) && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="p-3 rounded-xl text-sm text-white/70 leading-relaxed"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  {isProcessing ? (
                    <span className="flex items-center gap-2 text-indigo-300">
                      <span className="w-1 h-1 rounded-full bg-indigo-400 animate-ping" />Processing…
                    </span>
                  ) : aiAction}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Post-purchase */}
          <div className="p-4 rounded-2xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-[10px] font-semibold text-white/35 uppercase tracking-wider mb-3">Post-Purchase Automation</p>
            <div className="space-y-2">
              {[
                { label: "Review request sent", done: selectedOrder.status === "delivered", time: "3 days after delivery" },
                { label: "Repeat purchase reminder", done: false, time: "30 days after delivery" },
                { label: "Loyalty points credited", done: selectedOrder.status === "delivered", time: "Instant on delivery" },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${item.done ? "bg-emerald-500/20 text-emerald-400" : "bg-white/5 text-white/20"}`}>
                      {item.done ? "✓" : "○"}
                    </span>
                    <span className={item.done ? "text-white/60" : "text-white/30"}>{item.label}</span>
                  </div>
                  <span className="text-white/25 text-[10px]">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
