"use client";
import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import WelcomeScreen from "@/components/onboarding/WelcomeScreen";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import Dashboard from "@/components/dashboard/Dashboard";
import AuthScreen from "@/components/onboarding/AuthScreen";

export default function Home() {
  const { view, setView } = useAppStore();
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);

  // Check if user is already logged in (has storeId in localStorage)
  useEffect(() => {
    const storeId = localStorage.getItem("storeId");
    if (storeId) {
      // Verify the session is still valid
      fetch("/api/auth/me")
        .then(r => {
          if (r.ok) {
            setIsAuthed(true);
            if (view === "welcome") setView("dashboard");
          } else {
            localStorage.removeItem("storeId");
          }
        })
        .catch(() => {})
        .finally(() => setAuthChecked(true));
    } else {
      setAuthChecked(true);
    }
  }, []);

  if (!authChecked) {
    return (
      <main className="w-full h-screen flex items-center justify-center bg-[#050508]">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </main>
    );
  }

  // Show auth if not logged in and trying to access dashboard/onboarding
  if (!isAuthed && (view === "dashboard" || view === "onboarding")) {
    return (
      <main className="w-full h-screen overflow-hidden">
        <AuthScreen onDone={() => { setIsAuthed(true); setView("dashboard"); }} />
      </main>
    );
  }

  return (
    <main className="w-full h-screen overflow-hidden" style={{ background: "var(--background)" }}>
      {view === "welcome" && !isAuthed && <WelcomeScreen />}
      {view === "welcome" && isAuthed && <Dashboard />}
      {view === "onboarding" && <OnboardingFlow />}
      {view === "dashboard" && <Dashboard />}
    </main>
  );
}
