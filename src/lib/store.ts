"use client";
import { create } from "zustand";

export type OnboardingStep = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type AppView = "welcome" | "onboarding" | "dashboard";
export type AutomationMode = "manual" | "approval" | "smart" | "autopilot";

interface AppState {
  view: AppView;
  onboardingStep: OnboardingStep;
  userName: string;
  selectedVoice: string;
  aiPersonality: string;
  businessGoals: string[];
  connectedStore: string | null;
  automationMode: AutomationMode;
  isAiSpeaking: boolean;
  isListening: boolean;
  activeAgent: string | null;
  chatMessages: ChatMessage[];
  timeline: TimelineItem[];
  pendingApprovals: Approval[];
  notifications: Notification[];

  setView: (view: AppView) => void;
  nextOnboardingStep: () => void;
  setUserName: (name: string) => void;
  setSelectedVoice: (voice: string) => void;
  setAiPersonality: (p: string) => void;
  toggleGoal: (goal: string) => void;
  setConnectedStore: (store: string) => void;
  setAutomationMode: (mode: AutomationMode) => void;
  setIsAiSpeaking: (v: boolean) => void;
  setIsListening: (v: boolean) => void;
  setActiveAgent: (agent: string | null) => void;
  addMessage: (msg: ChatMessage) => void;
  addTimelineItem: (item: TimelineItem) => void;
  approveItem: (id: string) => void;
  dismissNotification: (id: string) => void;
}

export interface ChatMessage {
  id: string;
  role: "ai" | "user";
  content: string;
  timestamp: Date;
  agent?: string;
}

export interface TimelineItem {
  id: string;
  action: string;
  agent: string;
  status: "completed" | "pending" | "approved" | "rejected";
  impact?: string;
  timestamp: Date;
}

export interface Approval {
  id: string;
  title: string;
  description: string;
  agent: string;
  impact: string;
  confidence: number;
  timestamp: Date;
}

export interface Notification {
  id: string;
  type: "success" | "warning" | "info" | "danger";
  title: string;
  body: string;
  timestamp: Date;
}

const sampleMessages: ChatMessage[] = [
  {
    id: "1",
    role: "ai",
    content: "Good morning! I've analyzed your store overnight. Revenue is up 12% this week. I've identified 3 high-impact opportunities — want me to walk you through them?",
    timestamp: new Date(Date.now() - 60000 * 5),
    agent: "CEO Agent",
  },
];

const sampleTimeline: TimelineItem[] = [
  { id: "1", action: "Optimized 24 product descriptions for SEO", agent: "SEO Agent", status: "completed", impact: "+18% organic traffic est.", timestamp: new Date(Date.now() - 3600000 * 2) },
  { id: "2", action: "Recovered 3 abandoned carts via WhatsApp", agent: "WhatsApp Agent", status: "completed", impact: "+₹4,200 recovered", timestamp: new Date(Date.now() - 3600000) },
  { id: "3", action: "Homepage hero section redesign", agent: "Design Agent", status: "pending", impact: "+7% conversion est.", timestamp: new Date(Date.now() - 1800000) },
  { id: "4", action: "Dynamic pricing updated for 12 products", agent: "Pricing Agent", status: "completed", impact: "+3.2% margin", timestamp: new Date(Date.now() - 900000) },
];

const sampleApprovals: Approval[] = [
  { id: "a1", title: "Redesign Homepage Hero", description: "I've designed a new hero section with stronger CTA and lifestyle imagery. A/B test shows 7% conversion lift.", agent: "Design Agent", impact: "+₹28,000/month est.", confidence: 87, timestamp: new Date(Date.now() - 1800000) },
  { id: "a2", title: "Launch Win-Back Email Campaign", description: "105 customers haven't purchased in 90 days. Personalized re-engagement campaign ready.", agent: "Email Agent", impact: "+₹12,500 recovery est.", confidence: 79, timestamp: new Date(Date.now() - 3600000) },
];

const sampleNotifications: Notification[] = [
  { id: "n1", type: "success", title: "Sales Spike!", body: "Revenue is 40% above yesterday's average. Trending product: Premium Leather Wallet.", timestamp: new Date(Date.now() - 300000) },
  { id: "n2", type: "warning", title: "Low Stock Alert", body: "Blue Denim Jacket (M, L) will run out in ~2 days based on current demand.", timestamp: new Date(Date.now() - 600000) },
];

export const useAppStore = create<AppState>((set) => ({
  view: "welcome",
  onboardingStep: 0,
  userName: "",
  selectedVoice: "Warm",
  aiPersonality: "Growth Coach",
  businessGoals: [],
  connectedStore: null,
  automationMode: "approval",
  isAiSpeaking: false,
  isListening: false,
  activeAgent: null,
  chatMessages: sampleMessages,
  timeline: sampleTimeline,
  pendingApprovals: sampleApprovals,
  notifications: sampleNotifications,

  setView: (view) => set({ view }),
  nextOnboardingStep: () =>
    set((s) => {
      const next = (s.onboardingStep + 1) as OnboardingStep;
      return next > 7 ? { view: "dashboard" as AppView, onboardingStep: 7 } : { onboardingStep: next };
    }),
  setUserName: (userName) => set({ userName }),
  setSelectedVoice: (selectedVoice) => set({ selectedVoice }),
  setAiPersonality: (aiPersonality) => set({ aiPersonality }),
  toggleGoal: (goal) =>
    set((s) => ({
      businessGoals: s.businessGoals.includes(goal)
        ? s.businessGoals.filter((g) => g !== goal)
        : [...s.businessGoals, goal],
    })),
  setConnectedStore: (connectedStore) => set({ connectedStore }),
  setAutomationMode: (automationMode) => set({ automationMode }),
  setIsAiSpeaking: (isAiSpeaking) => set({ isAiSpeaking }),
  setIsListening: (isListening) => set({ isListening }),
  setActiveAgent: (activeAgent) => set({ activeAgent }),
  addMessage: (msg) => set((s) => ({ chatMessages: [...s.chatMessages, msg] })),
  addTimelineItem: (item) => set((s) => ({ timeline: [item, ...s.timeline] })),
  approveItem: (id) =>
    set((s) => ({
      pendingApprovals: s.pendingApprovals.filter((a) => a.id !== id),
      timeline: [
        {
          id: `tl-${Date.now()}`,
          action: s.pendingApprovals.find((a) => a.id === id)?.title ?? "Action approved",
          agent: s.pendingApprovals.find((a) => a.id === id)?.agent ?? "AI Agent",
          status: "approved" as const,
          impact: s.pendingApprovals.find((a) => a.id === id)?.impact,
          timestamp: new Date(),
        },
        ...s.timeline,
      ],
    })),
  dismissNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
}));
