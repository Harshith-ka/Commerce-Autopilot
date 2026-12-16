"use client";
import { motion } from "framer-motion";

export type DashboardModule =
  | "overview"
  | "website-builder"
  | "codebase-agent"
  | "store-creation"
  | "product-ai"
  | "marketing"
  | "customer-support"
  | "whatsapp"
  | "seo"
  | "sales"
  | "orders"
  | "inventory"
  | "insights"
  | "content"
  | "advisor"
  | "email"
  | "pricing"
  | "blog"
  | "personalization"
  | "catalog"
  | "reviews"
  | "image-studio"
  | "bundles"
  | "theme"
  | "advertising"
  | "decisions"
  | "journal"
  | "customer"
  | "agency"
  | "settings";

const NAV_ITEMS: { id: DashboardModule; label: string; icon: string; badge?: string; color: string; divider?: boolean }[] = [
  { id: "overview",          label: "Voice OS",            icon: "🎙️", color: "#6366f1" },

  // BUILD
  { id: "website-builder",  label: "Website Builder",   icon: "🌐", color: "#06b6d4", divider: true, badge: "NEW" },
  { id: "codebase-agent",   label: "Codebase Agent",    icon: "🤖", color: "#8b5cf6", badge: "NEW" },

  // CORE 12 FEATURES
  { id: "store-creation",   label: "Store Creation",    icon: "🏗️", color: "#8b5cf6", divider: true },
  { id: "product-ai",      label: "Products",           icon: "📦", color: "#10b981", badge: "234" },
  { id: "marketing",       label: "AI Marketing",       icon: "📢", color: "#f59e0b" },
  { id: "customer-support",label: "Customer Support",   icon: "🎧", color: "#06b6d4", badge: "3" },
  { id: "whatsapp",        label: "WhatsApp",           icon: "💬", color: "#25d366", badge: "47" },
  { id: "seo",             label: "SEO",                icon: "🔍", color: "#3b82f6", badge: "94" },
  { id: "sales",           label: "Sales AI",           icon: "🎯", color: "#a855f7" },
  { id: "orders",          label: "Orders",             icon: "🚚", color: "#f97316", badge: "!" },
  { id: "inventory",       label: "Inventory",          icon: "📊", color: "#84cc16", badge: "!" },
  { id: "insights",        label: "Insights",           icon: "📈", color: "#06b6d4", divider: true },
  { id: "content",         label: "Content AI",         icon: "✍️", color: "#f97316" },
  { id: "advisor",         label: "AI Advisor",         icon: "🧠", color: "#6366f1", badge: "5" },

  // EXTENDED TOOLS
  { id: "email",           label: "Email AI",           icon: "📧", color: "#3b82f6", divider: true },
  { id: "pricing",         label: "Pricing AI",         icon: "💰", color: "#f59e0b", badge: "12" },
  { id: "reviews",         label: "Reviews",            icon: "⭐", color: "#f59e0b", badge: "2" },
  { id: "image-studio",    label: "Image Studio",       icon: "🖼️", color: "#a855f7" },
  { id: "bundles",         label: "Bundle AI",          icon: "🎁", color: "#f97316" },
  { id: "theme",           label: "Theme AI",           icon: "🎨", color: "#06b6d4" },
  { id: "decisions",       label: "Decisions",          icon: "⚖️", color: "#6366f1", badge: "1" },
  { id: "journal",         label: "Journal",            icon: "📋", color: "#10b981" },
  { id: "agency",          label: "Agency",             icon: "🏢", color: "#a855f7", divider: true },
  { id: "settings",        label: "Settings",           icon: "⚙️", color: "#6b7280" },
];

interface SidebarProps {
  active: DashboardModule;
  onChange: (m: DashboardModule) => void;
}

export default function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <div className="flex flex-col h-full py-2 px-1.5 gap-0.5 overflow-y-auto" style={{ width: 52 }}>
      {NAV_ITEMS.map((item) => (
        <div key={item.id}>
          {item.divider && <div className="my-1.5 mx-2 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />}
          <motion.button
            onClick={() => onChange(item.id)}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.93 }}
            title={item.label}
            className="relative flex items-center justify-center w-8 h-8 rounded-xl transition-all mx-auto"
            style={{
              background: active === item.id ? `${item.color}20` : "transparent",
              border: `1px solid ${active === item.id ? `${item.color}50` : "transparent"}`,
            }}
          >
            <span className="text-sm leading-none">{item.icon}</span>

            {item.badge && (
              <div className="absolute -top-1 -right-1 min-w-[13px] h-[13px] rounded-full flex items-center justify-center text-[7px] font-bold px-0.5"
                style={{ background: item.badge === "!" ? "#ef4444" : item.color, color: "white" }}>
                {item.badge === "!" ? "" : item.badge.length > 2 ? "+" : item.badge}
              </div>
            )}

            {active === item.id && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-full -ml-1.5" style={{ background: item.color }} />
            )}
          </motion.button>
        </div>
      ))}
    </div>
  );
}
