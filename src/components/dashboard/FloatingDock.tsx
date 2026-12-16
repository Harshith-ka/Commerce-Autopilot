"use client";
import React from "react";
import { motion } from "framer-motion";
import { type DashboardModule } from "./Sidebar";

interface FloatingDockProps {
  active: DashboardModule;
  onChange: (m: DashboardModule) => void;
}

interface DockGroup {
  category: string;
  items: {
    id: DashboardModule;
    label: string;
    icon: string;
    badge?: string;
    accent: string;
  }[];
}

const DOCK_GROUPS: DockGroup[] = [
  {
    category: "CORE",
    items: [
      { id: "overview", label: "Autopilot Cockpit", icon: "🛸", accent: "#6366f1" },
      { id: "decisions", label: "Decision Engine", icon: "⚖️", badge: "1", accent: "#a855f7" },
      { id: "journal", label: "Change Journal", icon: "📋", accent: "#10b981" },
    ],
  },
  {
    category: "AUTONOMOUS AGENTS",
    items: [
      { id: "product-ai", label: "Product AI Studio", icon: "📦", badge: "234", accent: "#10b981" },
      { id: "seo", label: "SEO & AEO Agent", icon: "🔍", badge: "94", accent: "#06b6d4" },
      { id: "pricing", label: "Pricing AI Radar", icon: "💰", badge: "12", accent: "#f59e0b" },
      { id: "catalog", label: "Omnichannel Sync", icon: "🗂️", badge: "7", accent: "#ec4899" },
      { id: "inventory", label: "Inventory Intelligence", icon: "📊", accent: "#84cc16" },
    ],
  },
  {
    category: "CREATIVE & MARKETING",
    items: [
      { id: "theme", label: "Theme & Layout AI", icon: "🎨", accent: "#06b6d4" },
      { id: "image-studio", label: "Image Studio", icon: "🖼️", accent: "#a855f7" },
      { id: "whatsapp", label: "WhatsApp Agent", icon: "💬", accent: "#22c55e" },
      { id: "email", label: "Email Autopilot", icon: "📧", accent: "#3b82f6" },
      { id: "blog", label: "SEO Blog Autopilot", icon: "✍️", accent: "#f97316" },
    ],
  },
  {
    category: "SYSTEM & MULTI-STORE",
    items: [
      { id: "customer", label: "Customer Intelligence", icon: "👥", accent: "#06b6d4" },
      { id: "agency", label: "Multi-Store Command", icon: "🏢", accent: "#6366f1" },
      { id: "settings", label: "System Config", icon: "⚙️", accent: "#8a91a4" },
    ],
  },
];

export default function FloatingDock({ active, onChange }: FloatingDockProps) {
  return (
    <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-2xl glass-dock flex items-center gap-2 border border-white/[0.12] shadow-2xl">
      {DOCK_GROUPS.map((group, groupIndex) => (
        <React.Fragment key={group.category}>
          {groupIndex > 0 && (
            <div className="h-7 w-[1px] bg-white/[0.08] mx-0.5" />
          )}
          <div className="flex items-center gap-1">
            {group.items.map((item) => {
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onChange(item.id)}
                  className="group relative flex flex-col items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 focus:outline-none"
                >
                  {/* Active Background & Glow */}
                  {isActive && (
                    <motion.div
                      layoutId="dock-active-bg"
                      className="absolute inset-0 rounded-xl bg-white/[0.1] border border-white/[0.16]"
                      transition={{ type: "spring", stiffness: 450, damping: 30 }}
                    />
                  )}

                  {/* Icon */}
                  <span
                    className={`text-base relative z-10 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? "scale-105" : "opacity-75 group-hover:opacity-100"
                    }`}
                  >
                    {item.icon}
                  </span>

                  {/* Active Bottom Indicator Dot */}
                  {isActive && (
                    <motion.span
                      layoutId="dock-active-dot"
                      className="absolute -bottom-1.5 w-3 h-0.5 rounded-full"
                      style={{ backgroundColor: item.accent }}
                      transition={{ type: "spring", stiffness: 450, damping: 30 }}
                    />
                  )}

                  {/* Notification Badge */}
                  {item.badge && (
                    <span
                      className="absolute -top-1 -right-1 px-1 py-0.2 min-w-[14px] h-[14px] flex items-center justify-center rounded-full text-[9px] font-mono font-bold text-white shadow-sm"
                      style={{
                        backgroundColor: item.accent,
                        boxShadow: `0 0 8px ${item.accent}60`,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}

                  {/* Tooltip on Hover */}
                  <div className="absolute -top-9 px-2.5 py-1 rounded-lg bg-[#0e1017] border border-white/15 text-[11px] font-medium text-white shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50">
                    {item.label}
                  </div>
                </button>
              );
            })}
          </div>
        </React.Fragment>
      ))}
    </nav>
  );
}
