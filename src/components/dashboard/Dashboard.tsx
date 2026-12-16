"use client";
import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AutopilotHeader from "./AutopilotHeader";
import CommandPalette from "./CommandPalette";
import PureVoiceAgentOS from "./PureVoiceAgentOS";
import Sidebar, { type DashboardModule } from "./Sidebar";

// Build tools
import WebsiteBuilder from "@/components/modules/WebsiteBuilder";
import CodebaseAgent from "@/components/modules/CodebaseAgent";

// Core 12 feature modules
import StoreCreation from "@/components/modules/StoreCreation";
import ProductAI from "@/components/modules/ProductAI";
import AdvertisingAgent from "@/components/modules/AdvertisingAgent";
import CustomerSupport from "@/components/modules/CustomerSupport";
import WhatsAppAgent from "@/components/modules/WhatsAppAgent";
import SEOAgent from "@/components/modules/SEOAgent";
import Personalization from "@/components/modules/Personalization";
import OrderManagement from "@/components/modules/OrderManagement";
import InventoryAI from "@/components/modules/InventoryAI";
import CustomerIntelligence from "@/components/modules/CustomerIntelligence";
import BlogAI from "@/components/modules/BlogAI";
import AIBusinessAdvisor from "@/components/modules/AIBusinessAdvisor";

// Extended tools
import EmailAgent from "@/components/modules/EmailAgent";
import PricingAI from "@/components/modules/PricingAI";
import ReviewIntelligence from "@/components/modules/ReviewIntelligence";
import ImageStudio from "@/components/modules/ImageStudio";
import BundleAI from "@/components/modules/BundleAI";
import ThemeAI from "@/components/modules/ThemeAI";
import DecisionCenter from "./DecisionCenter";
import ChangeJournal from "./ChangeJournal";
import AgencyDashboard from "@/components/modules/AgencyDashboard";
import Settings from "@/components/modules/Settings";

const MODULE_MAP: Record<DashboardModule, React.ComponentType | null> = {
  overview:          null,
  "website-builder": WebsiteBuilder,
  "codebase-agent":  CodebaseAgent,
  "store-creation":  StoreCreation,
  "product-ai":     ProductAI,
  marketing:        AdvertisingAgent,
  "customer-support": CustomerSupport,
  whatsapp:         WhatsAppAgent,
  seo:              SEOAgent,
  sales:            Personalization,
  orders:           OrderManagement,
  inventory:        InventoryAI,
  insights:         CustomerIntelligence,
  content:          BlogAI,
  advisor:          AIBusinessAdvisor,
  email:            EmailAgent,
  pricing:          PricingAI,
  blog:             BlogAI,
  personalization:  Personalization,
  catalog:          null,  // redirect to store-creation
  reviews:          ReviewIntelligence,
  "image-studio":   ImageStudio,
  bundles:          BundleAI,
  theme:            ThemeAI,
  advertising:      AdvertisingAgent,
  decisions:        DecisionCenter,
  journal:          ChangeJournal,
  customer:         CustomerIntelligence,
  agency:           AgencyDashboard,
  settings:         Settings,
};

const MODULE_LABELS: Record<DashboardModule, string> = {
  overview:          "Voice Autopilot OS",
  "website-builder": "Website Builder",
  "codebase-agent":  "Codebase Agent",
  "store-creation":  "AI Store Creation",
  "product-ai":      "Product Management",
  marketing:         "AI Marketing",
  "customer-support":"Customer Support",
  whatsapp:          "WhatsApp Commerce",
  seo:               "SEO Optimisation",
  sales:             "Sales Assistance",
  orders:            "Order Management",
  inventory:         "Inventory AI",
  insights:          "Business Insights",
  content:           "Content Creation",
  advisor:           "AI Business Advisor",
  email:             "Email Campaigns",
  pricing:           "Pricing AI",
  blog:              "Blog AI",
  personalization:   "Personalisation",
  catalog:           "Catalog Sync",
  reviews:           "Review Intelligence",
  "image-studio":    "Image Studio",
  bundles:           "Bundle AI",
  theme:             "Theme AI",
  advertising:       "Advertising Agent",
  decisions:         "Decision Center",
  journal:           "Change Journal",
  customer:          "Customer Intelligence",
  agency:            "Agency Dashboard",
  settings:          "Settings",
};

export default function Dashboard() {
  const [activeModule, setActiveModule] = useState<DashboardModule>("overview");
  const [cmdOpen, setCmdOpen] = useState(false);

  const isOverview = activeModule === "overview";
  const ActiveModule = MODULE_MAP[activeModule];
  const currentModuleName = MODULE_LABELS[activeModule];

  const navigate = useCallback((module: string) => {
    if (Object.keys(MODULE_MAP).includes(module)) {
      setActiveModule(module as DashboardModule);
    }
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
      if (e.key === "Escape" && !isOverview) {
        setActiveModule("overview");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOverview]);

  return (
    <div className="w-full h-screen flex flex-col overflow-hidden bg-[#08090c] text-[#f1f3f7] relative">
      <div className="fixed inset-0 pointer-events-none z-0" style={{
        background: "radial-gradient(circle at 15% 20%, rgba(99,102,241,0.08) 0%, transparent 45%), radial-gradient(circle at 85% 80%, rgba(6,182,212,0.06) 0%, transparent 45%)",
      }} />

      <AutopilotHeader
        onOpenSearch={() => setCmdOpen(true)}
        onNavigateHome={() => setActiveModule("overview")}
        activeModuleName={isOverview ? undefined : currentModuleName}
      />

      <main className="flex-1 overflow-hidden relative z-10 flex flex-col">
        <AnimatePresence mode="wait">
          {isOverview ? (
            <motion.div key="voice-os"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.25 }}
              className="w-full h-full">
              <PureVoiceAgentOS />
            </motion.div>
          ) : (
            <motion.div key={activeModule}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="w-full h-full flex overflow-hidden">

              {/* Slim sidebar */}
              <div className="flex-shrink-0 h-full overflow-y-auto"
                style={{ background: "rgba(255,255,255,0.015)", borderRight: "1px solid rgba(255,255,255,0.06)" }}>
                <Sidebar active={activeModule} onChange={setActiveModule} />
              </div>

              {/* Module content */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Module breadcrumb bar */}
                <div className="w-full px-5 py-3 border-b border-white/[0.07] bg-[#0e1017]/50 backdrop-blur-md flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setActiveModule("overview")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] font-mono text-white/60 hover:text-white transition-all">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                      VOICE OS
                    </button>
                    <span className="text-white/15">/</span>
                    <h1 className="text-sm font-semibold text-white/85">{currentModuleName}</h1>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    AUTOPILOT ACTIVE
                  </span>
                </div>

                {/* Module body */}
                <div className="flex-1 overflow-hidden">
                  {ActiveModule ? (
                    <div className="h-full overflow-y-auto">
                      <ActiveModule />
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-white/30 text-sm">
                      Module coming soon
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} onNavigate={navigate} />
    </div>
  );
}
