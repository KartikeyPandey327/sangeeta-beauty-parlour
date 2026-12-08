"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Sparkles,
  Lock,
  Sun,
  Moon,
  Power,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  Plus,
  BarChart3,
  MessageSquare,
  ArrowLeft,
  UserPlus,
  Star,
  Eye,
  EyeOff,
  LogOut,
  History,
  XCircle,
  Languages,
} from "lucide-react";
import { LANGUAGE_LABELS, Language, TRANSLATIONS } from "@/lib/i18n";
import {
  Appointment,
  AppointmentStatus,
  Customer,
  ParlourSettings,
  Review,
  ServiceItem,
} from "@/lib/types";

type PublicSettings = Omit<ParlourSettings, "ownerPin">;
type SafeCustomer = Omit<Customer, "password">;

interface AppState {
  settings: PublicSettings;
  services: ServiceItem[];
  customers: SafeCustomer[];
  appointments: Appointment[];
  reviews: Review[];
}

const TIME_SLOTS = [
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "01:00 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
  "06:30 PM",
  "07:00 PM",
  "07:30 PM",
  "08:00 PM",
];

function parseTimeSlotMinutes(slot: string | null): number {
  if (!slot) return 9999;
  const match = slot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 9999;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export default function OwnerDashboard() {
  const [data, setData] = useState<AppState | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState<Language>("en");
  const [toast, setToast] = useState<string>("");

  const [activeTab, setActiveTab] = useState<
    "orders" | "history" | "schedule" | "customers" | "services" | "reviews"
  >("orders");

  // Prevent polling from overwriting recent optimistic updates
  const lastMutationAtRef = useRef<number>(0);

  // Time assignment map per appointment id
  const [timeDrafts, setTimeDrafts] = useState<Record<string, string>>({});

  // Walk-in form
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInServiceIds, setWalkInServiceIds] = useState<string[]>([]);
  const [walkInTime, setWalkInTime] = useState("12:00 PM");

  // New service form
  const [newSrvName, setNewSrvName] = useState("");
  const [newSrvCat, setNewSrvCat] =
    useState<ServiceItem["category"]>("Facial & Skin");
  const [newSrvPrice, setNewSrvPrice] = useState("");
  const [newSrvDuration, setNewSrvDuration] = useState("45");

  // Review reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Selected customer for history inspection
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [today, setToday] = useState<string>("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const fetchState = useCallback(async (force = false) => {
    if (!force && Date.now() - lastMutationAtRef.current < 3500) {
      return;
    }
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as AppState;
        if (force || Date.now() - lastMutationAtRef.current >= 3500) {
          setData(json);
        }
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  useEffect(() => {
    fetchState(true);
    const interval = setInterval(() => fetchState(false), 3000);
    return () => clearInterval(interval);
  }, [fetchState]);

  useEffect(() => {
    setToday(new Date().toISOString().split("T")[0]);
    const savedTheme = localStorage.getItem("sangeeta_theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
    const savedLang = localStorage.getItem("sangeeta_lang") as Language | null;
    if (savedLang && ["en", "hi", "hinglish"].includes(savedLang)) {
      setLang(savedLang);
    }
    if (localStorage.getItem("sangeeta_owner_auth") === "1") {
      setAuthenticated(true);
    }
  }, []);

  const cycleLanguage = () => {
    const order: Language[] = ["en", "hi", "hinglish"];
    const next = order[(order.indexOf(lang) + 1) % order.length];
    setLang(next);
    localStorage.setItem("sangeeta_lang", next);
  };

  const t = TRANSLATIONS[lang];

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("sangeeta_theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("sangeeta_theme", "light");
      }
      return next;
    });
  };

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError("");
    const res = await fetch("/api/auth/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (res.ok) {
      setAuthenticated(true);
      localStorage.setItem("sangeeta_owner_auth", "1");
    } else {
      setPinError("Incorrect Owner Password. Please try again.");
    }
  };

  const toggleParlourOpen = async () => {
    if (!data) return;
    lastMutationAtRef.current = Date.now();
    const nextOpen = !data.settings.isOpen;
    setData((prev) =>
      prev ? { ...prev, settings: { ...prev.settings, isOpen: nextOpen } } : prev
    );
    showToast(nextOpen ? "Parlour is now OPEN" : "Parlour is now CLOSED");

    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOpen: nextOpen }),
    });
  };

  const updateAppointment = async (
    id: string,
    updates: { assignedTime?: string; status?: AppointmentStatus },
    message?: string
  ) => {
    lastMutationAtRef.current = Date.now();
    setData((prev) =>
      prev
        ? {
            ...prev,
            appointments: prev.appointments.map((a) =>
              a.id === id ? { ...a, ...updates } : a
            ),
          }
        : prev
    );
    if (message) showToast(message);

    await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
  };

  const toggleServiceAvailability = async (srv: ServiceItem) => {
    lastMutationAtRef.current = Date.now();
    const nextAvail = !srv.available;
    setData((prev) =>
      prev
        ? {
            ...prev,
            services: prev.services.map((s) =>
              s.id === srv.id ? { ...s, available: nextAvail } : s
            ),
          }
        : prev
    );
    showToast(`${srv.name} marked ${nextAvail ? "Available" : "Unavailable"}`);

    await fetch("/api/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: srv.id, available: nextAvail }),
    });
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrvName || !newSrvPrice) return;
    lastMutationAtRef.current = Date.now();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newSrvName,
        category: newSrvCat,
        price: Number(newSrvPrice),
        durationMins: Number(newSrvDuration || 45),
      }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.service) {
        setData((prev) =>
          prev ? { ...prev, services: [...prev.services, json.service] } : prev
        );
      }
      setNewSrvName("");
      setNewSrvPrice("");
      showToast("New service added!");
    }
  };

  const handleAddWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName || walkInServiceIds.length === 0) return;
    lastMutationAtRef.current = Date.now();
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: walkInName,
        customerPhone: walkInPhone || "Walk-in",
        serviceIds: walkInServiceIds,
        requestedDate: today || new Date().toISOString().split("T")[0],
        assignedTime: walkInTime,
        status: "Completed",
        isWalkIn: true,
        notes: "Walk-in visit recorded by owner",
      }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.appointment) {
        setData((prev) =>
          prev
            ? { ...prev, appointments: [json.appointment, ...prev.appointments] }
            : prev
        );
      }
      setWalkInName("");
      setWalkInPhone("");
      setWalkInServiceIds([]);
      showToast("Walk-in visit saved to history!");
    }
  };

  const handleReplyReview = async (reviewId: string) => {
    const reply = replyDrafts[reviewId];
    if (!reply?.trim()) return;
    lastMutationAtRef.current = Date.now();
    setData((prev) =>
      prev
        ? {
            ...prev,
            reviews: prev.reviews.map((r) =>
              r.id === reviewId ? { ...r, ownerReply: reply.trim() } : r
            ),
          }
        : prev
    );
    setReplyDrafts((prev) => ({ ...prev, [reviewId]: "" }));
    showToast("Reply published!");

    await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: reviewId, ownerReply: reply }),
    });
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] dark:bg-[#141112] p-4">
        <div className="w-full max-w-md rounded-3xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-8 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9B6348] dark:text-[#DFAC92] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Customer Site
            </Link>
            <button
              onClick={toggleDarkMode}
              className="rounded-full p-2 border border-[#E8D5C4] dark:border-[#3A3032]"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C99A7E]/20 text-[#9B6348] dark:text-[#DFAC92]">
            <Lock className="h-6 w-6" />
          </div>

          <div>
            <h1 className="font-serif-display text-2xl font-bold">
              Sangeeta Studio Owner Login
            </h1>
            <p className="text-xs text-[#6B5E5E] dark:text-[#B8ACAC] mt-1">
              Enter your Owner Password to manage Open/Closed status, assign appointment
              times, and view customer history.
            </p>
          </div>

          <form onSubmit={handlePinLogin} className="space-y-3">
            <div className="relative">
              <input
                type={showPin ? "text" : "password"}
                required
                autoComplete="current-password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter Owner Password"
                className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-4 py-2.5 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-[#C99A7E]"
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                aria-label={showPin ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6E6F] hover:text-[#231F20] dark:hover:text-white"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {pinError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{pinError}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-[#231F20] dark:bg-[#C99A7E] py-2.5 text-sm font-semibold text-white dark:text-[#141112] hover:opacity-90 transition"
            >
              Unlock Owner Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] dark:bg-[#141112]">
        <Sparkles className="h-7 w-7 animate-spin text-[#C99A7E]" />
      </div>
    );
  }

  const { settings, services, customers, appointments, reviews } = data;

  const activeOrders = appointments.filter(
    (a) => a.status === "Pending" || a.status === "Confirmed" || a.status === "Rescheduled"
  );
  const pastOrders = appointments.filter(
    (a) => a.status === "Completed" || a.status === "Cancelled"
  );

  const pendingCount = appointments.filter((a) => a.status === "Pending").length;
  const confirmedToday = appointments
    .filter((a) => a.requestedDate === today && a.status === "Confirmed")
    .sort(
      (a, b) =>
        parseTimeSlotMinutes(a.assignedTime) - parseTimeSlotMinutes(b.assignedTime)
    );
  const completedCount = appointments.filter((a) => a.status === "Completed").length;

  const serviceCounts: Record<string, number> = {};
  appointments
    .filter((a) => a.status !== "Cancelled")
    .forEach((a) => {
      a.serviceNames.forEach((name) => {
        serviceCounts[name] = (serviceCounts[name] || 0) + 1;
      });
    });
  const topServices = Object.entries(serviceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const maxServiceCount = Math.max(1, ...topServices.map(([, c]) => c));

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#141112] text-[#231F20] dark:text-[#F5EFE8]">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full bg-[#231F20] dark:bg-[#C99A7E] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#141112] shadow-xl">
          ✓ {toast}
        </div>
      )}

      {/* Owner Header */}
      <header className="sticky top-0 z-40 border-b border-[#E8D5C4]/80 dark:border-[#2E2627] bg-[#FAF7F2]/95 dark:bg-[#141112]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D5C4] dark:border-[#3A3032] px-3.5 py-1.5 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.customerSite}
            </Link>
            <div>
              <h1 className="font-serif-display text-lg sm:text-xl font-bold leading-tight">
                {settings.name} — {t.ownerTitle}
              </h1>
              <p className="text-[11px] text-[#7A6E6F] dark:text-[#A89B9C]">
                {t.ownerLiveSynced}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={cycleLanguage}
              title="Switch Language: English / हिन्दी / Hinglish"
              aria-label="Translate Language"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] px-3 text-xs font-semibold text-[#7A5442] dark:text-[#DFAC92] hover:scale-105 transition"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{LANGUAGE_LABELS[lang]}</span>
            </button>
            <button
              onClick={toggleParlourOpen}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-sm transition active:scale-95 ${
                settings.isOpen
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-rose-600 text-white hover:bg-rose-700"
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              {settings.isOpen ? "OPEN (Click to Close)" : "CLOSED (Click to Open)"}
            </button>

            <button
              onClick={toggleDarkMode}
              aria-label="Toggle Dark Mode"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819]"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              onClick={() => {
                setAuthenticated(false);
                localStorage.removeItem("sangeeta_owner_auth");
              }}
              title="Lock Owner Dashboard"
              aria-label="Log Out"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-7">
        {/* Clean Summary KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-[#E8D5C4]/80 dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-4">
            <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">Pending Requests</p>
            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8D5C4]/80 dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-4">
            <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">Confirmed Today</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {confirmedToday.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8D5C4]/80 dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-4">
            <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">Completed Visits</p>
            <p className="mt-1 text-2xl font-bold">{completedCount}</p>
          </div>
          <div className="rounded-2xl border border-[#E8D5C4]/80 dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-4">
            <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">Registered Clients</p>
            <p className="mt-1 text-2xl font-bold">{customers.length}</p>
          </div>

          <div className="rounded-2xl border border-[#E8D5C4]/80 dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9B6348] dark:text-[#DFAC92] mb-2">
              <BarChart3 className="h-3.5 w-3.5" />
              Popular Services
            </div>
            {topServices.length === 0 ? (
              <p className="text-xs text-[#7A6E6F]">No bookings yet</p>
            ) : (
              <div className="space-y-1.5">
                {topServices.map(([name, count]) => (
                  <div key={name} className="text-[11px]">
                    <div className="flex justify-between mb-0.5">
                      <span className="truncate max-w-[130px]">{name}</span>
                      <span className="font-bold">{count}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#EFE7DF] dark:bg-[#2A2325]">
                      <div
                        className="h-1.5 rounded-full bg-[#C99A7E]"
                        style={{ width: `${(count / maxServiceCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Clean Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E8D5C4]/80 dark:border-[#2E2627] pb-3">
          {[
            {
              id: "orders",
              label: `${t.activeOrders} (${activeOrders.length})`,
              icon: Calendar,
            },
            {
              id: "history",
              label: `${t.orderHistory} (${pastOrders.length})`,
              icon: History,
            },
            { id: "schedule", label: t.todaySchedule, icon: Clock },
            { id: "customers", label: t.clientProfiles, icon: Users },
            { id: "services", label: t.servicesTab, icon: Sparkles },
            { id: "reviews", label: `${t.reviewsTab} (${reviews.length})`, icon: MessageSquare },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#231F20] dark:bg-[#C99A7E] text-white dark:text-[#141112]"
                    : "bg-white dark:bg-[#1D1819] border border-[#E8D5C4] dark:border-[#3A3032] hover:border-[#C99A7E]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Active Orders Queue ONLY (Pending / Confirmed / Rescheduled) */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {activeOrders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D9C8BC] dark:border-[#3A3032] p-10 text-center text-sm text-[#7A6E6F]">
                No active appointment requests right now. Completed &amp; cancelled visits
                are in the <strong>Order History</strong> tab.
              </div>
            ) : (
              activeOrders.map((apt) => {
                const pastCount = appointments.filter(
                  (a) => a.customerId === apt.customerId && a.status === "Completed"
                ).length;
                const draftTime = timeDrafts[apt.id] ?? apt.assignedTime ?? "11:30 AM";

                return (
                  <div
                    key={apt.id}
                    className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl border border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-5 shadow-sm"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            apt.status === "Pending"
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          }`}
                        >
                          {apt.status}
                        </span>
                        <span className="font-bold text-base">{apt.customerName}</span>
                        <span className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                          {apt.customerPhone} • {pastCount} completed visits
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-[#9B6348] dark:text-[#DFAC92]">
                        {apt.serviceNames.join(" + ")} — ₹{apt.totalPrice}
                      </p>
                      <p className="text-xs text-[#6B5E5E] dark:text-[#B8ACAC]">
                        Date: <strong>{apt.requestedDate}</strong>
                        {apt.assignedTime ? (
                          <>
                            {" "}
                            • Assigned Time: <strong>{apt.assignedTime}</strong>
                          </>
                        ) : (
                          <> • Needs time assignment</>
                        )}
                        {apt.notes && <> • Note: &ldquo;{apt.notes}&rdquo;</>}
                      </p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={draftTime}
                        onChange={(e) =>
                          setTimeDrafts((prev) => ({ ...prev, [apt.id]: e.target.value }))
                        }
                        className="rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3 py-2 text-xs font-semibold"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() =>
                          updateAppointment(
                            apt.id,
                            { assignedTime: draftTime, status: "Confirmed" },
                            `Confirmed for ${draftTime}`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 active:scale-95 transition"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {apt.status === "Confirmed" ? "Update Time" : t.assignAndConfirm}
                      </button>

                      {apt.status === "Confirmed" && (
                        <button
                          onClick={() =>
                            updateAppointment(
                              apt.id,
                              { status: "Completed" },
                              "Marked as Completed"
                            )
                          }
                          className="rounded-full bg-[#231F20] dark:bg-[#EFE7DF] px-4 py-2 text-xs font-semibold text-white dark:text-[#141112] active:scale-95 transition"
                        >
                          {t.markCompleted}
                        </button>
                      )}

                      <button
                        onClick={() =>
                          updateAppointment(
                            apt.id,
                            { status: "Cancelled" },
                            "Appointment Cancelled"
                          )
                        }
                        className="rounded-full border border-rose-300 dark:border-rose-800 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 active:scale-95 transition"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: Owner Order History (Completed & Cancelled — Read-Only!) */}
        {activeTab === "history" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-bold">
                Past Orders &amp; Cancelled Visits
              </h2>
              <span className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                Cancelled orders cannot be marked completed
              </span>
            </div>

            {pastOrders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D9C8BC] dark:border-[#3A3032] p-10 text-center text-sm text-[#7A6E6F]">
                No completed or cancelled orders yet.
              </div>
            ) : (
              <div className="space-y-3">
                {pastOrders.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#E8D5C4]/80 dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            apt.status === "Completed"
                              ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                              : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                          }`}
                        >
                          {apt.status === "Completed" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <XCircle className="h-3 w-3" />
                          )}
                          {apt.status}
                        </span>
                        <span className="font-semibold text-sm">{apt.customerName}</span>
                        <span className="text-xs text-[#7A6E6F]">
                          ({apt.customerPhone})
                        </span>
                      </div>
                      <p className="text-xs text-[#6B5E5E] dark:text-[#B8ACAC]">
                        {apt.serviceNames.join(" + ")} • Date: {apt.requestedDate}
                        {apt.assignedTime ? ` • ${apt.assignedTime}` : ""}
                      </p>
                    </div>
                    <span className="font-bold text-sm">₹{apt.totalPrice}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Today's Schedule + Walk-In Entry */}
        {activeTab === "schedule" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-serif-display text-2xl font-bold">
                Today&apos;s Confirmed Schedule ({today})
              </h2>
              {confirmedToday.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#D9C8BC] dark:border-[#3A3032] p-8 text-center text-sm text-[#7A6E6F]">
                  No confirmed slots for today yet. Assign times in the Active Orders tab!
                </div>
              ) : (
                <div className="space-y-3">
                  {confirmedToday.map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center justify-between rounded-2xl border border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-4"
                    >
                      <div className="flex items-center gap-4">
                        <span className="rounded-xl bg-[#C99A7E]/20 px-3 py-2 text-xs font-bold text-[#9B6348] dark:text-[#DFAC92]">
                          {apt.assignedTime || "TBD"}
                        </span>
                        <div>
                          <p className="font-semibold text-sm">{apt.customerName}</p>
                          <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                            {apt.serviceNames.join(", ")}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          updateAppointment(
                            apt.id,
                            { status: "Completed" },
                            "Marked as Completed"
                          )
                        }
                        className="rounded-full bg-[#231F20] dark:bg-[#C99A7E] px-4 py-1.5 text-xs font-semibold text-white dark:text-[#141112] active:scale-95 transition"
                      >
                        Mark Completed
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <form
                onSubmit={handleAddWalkIn}
                className="rounded-3xl border border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-[#C99A7E]" />
                  <h3 className="font-serif-display text-xl font-bold">
                    Add Walk-In Visit
                  </h3>
                </div>
                <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                  Record walk-in visitors so their service history stays complete.
                </p>
                <input
                  type="text"
                  required
                  placeholder="Customer Name"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3.5 py-2 text-sm"
                />
                <input
                  type="tel"
                  placeholder="Phone Number (optional)"
                  value={walkInPhone}
                  onChange={(e) => setWalkInPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3.5 py-2 text-sm"
                />
                <div>
                  <p className="text-xs font-semibold mb-1.5">Services Taken</p>
                  <div className="flex flex-wrap gap-1.5">
                    {services.map((s) => {
                      const active = walkInServiceIds.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() =>
                            setWalkInServiceIds((prev) =>
                              active ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                            )
                          }
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition ${
                            active
                              ? "bg-[#C99A7E] text-white border-[#C99A7E]"
                              : "border-[#E8D5C4] dark:border-[#3A3032]"
                          }`}
                        >
                          {s.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <select
                  value={walkInTime}
                  onChange={(e) => setWalkInTime(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3 py-2 text-sm"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      Time: {slot}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#C99A7E] py-2.5 text-xs font-semibold text-white hover:opacity-90 active:scale-95 transition"
                >
                  Save Walk-In Visit
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: Client Profiles & History */}
        {activeTab === "customers" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3">
              {customers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D9C8BC] dark:border-[#3A3032] p-6 text-sm text-[#7A6E6F]">
                  No registered clients yet.
                </div>
              ) : (
                customers.map((c) => {
                  const count = appointments.filter((a) => a.customerId === c.id).length;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCustomerId(c.id)}
                      className={`w-full text-left rounded-2xl border p-4 transition ${
                        selectedCustomerId === c.id
                          ? "border-[#C99A7E] bg-white dark:bg-[#241C1D]"
                          : "border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819]"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">{c.name}</span>
                        <span className="text-xs font-semibold text-[#9B6348] dark:text-[#DFAC92]">
                          {count} visits
                        </span>
                      </div>
                      <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C] mt-0.5">
                        {c.phone} {c.skinNotes ? `• ${c.skinNotes}` : ""}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-6">
              {selectedCustomerId ? (
                <div className="space-y-4">
                  <h3 className="font-serif-display text-2xl font-bold">
                    Visit History —{" "}
                    {customers.find((c) => c.id === selectedCustomerId)?.name}
                  </h3>
                  {appointments.filter((a) => a.customerId === selectedCustomerId)
                    .length === 0 ? (
                    <p className="text-sm text-[#7A6E6F]">
                      This client has not booked any visits yet.
                    </p>
                  ) : (
                    appointments
                      .filter((a) => a.customerId === selectedCustomerId)
                      .map((a) => (
                        <div
                          key={a.id}
                          className="rounded-2xl bg-[#FAF7F2] dark:bg-[#141112] p-4 flex justify-between items-center"
                        >
                          <div>
                            <p className="text-xs text-[#7A6E6F]">
                              {a.requestedDate} • {a.assignedTime || "No time assigned"} •{" "}
                              <strong>{a.status}</strong>
                            </p>
                            <p className="font-semibold text-sm mt-0.5">
                              {a.serviceNames.join(" + ")}
                            </p>
                          </div>
                          <span className="font-bold text-sm">₹{a.totalPrice}</span>
                        </div>
                      ))
                  )}
                </div>
              ) : (
                <p className="text-sm text-[#7A6E6F]">
                  Select a client on the left to inspect when they visited and what
                  services they took.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Services & Availability */}
        {activeTab === "services" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-3">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-4"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-[#9B6348] dark:text-[#DFAC92]">
                      {srv.category}
                    </p>
                    <h4 className="font-semibold">{srv.name}</h4>
                    <p className="text-xs text-[#7A6E6F]">
                      ₹{srv.price} • {srv.durationMins} mins
                    </p>
                  </div>
                  <button
                    onClick={() => toggleServiceAvailability(srv)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      srv.available
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-stone-500/15 text-stone-600 dark:text-stone-400"
                    }`}
                  >
                    {srv.available
                      ? "● Available (Click to Pause)"
                      : "○ Unavailable (Click to Enable)"}
                  </button>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <form
                onSubmit={handleAddService}
                className="rounded-3xl border border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-6 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-[#C99A7E]" />
                  <h3 className="font-serif-display text-xl font-bold">Add New Service</h3>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Service Name"
                  value={newSrvName}
                  onChange={(e) => setNewSrvName(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3 py-2 text-sm"
                />
                <select
                  value={newSrvCat}
                  onChange={(e) =>
                    setNewSrvCat(e.target.value as ServiceItem["category"])
                  }
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3 py-2 text-sm"
                >
                  <option value="Facial & Skin">Facial &amp; Skin</option>
                  <option value="Hair">Hair</option>
                  <option value="Bridal & Makeup">Bridal &amp; Makeup</option>
                  <option value="Nails & Spa">Nails &amp; Spa</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    placeholder="Price (₹)"
                    value={newSrvPrice}
                    onChange={(e) => setNewSrvPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Mins"
                    value={newSrvDuration}
                    onChange={(e) => setNewSrvDuration(e.target.value)}
                    className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#C99A7E] py-2.5 text-xs font-semibold text-white active:scale-95 transition"
                >
                  Add Service
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 6: Public Reviews */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D9C8BC] dark:border-[#3A3032] p-10 text-center text-sm text-[#7A6E6F]">
                No customer reviews yet.
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold">{rev.customerName}</span>
                      <span className="text-xs text-[#7A6E6F] ml-2">
                        ({rev.serviceName}) • {rev.createdAt}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                      <Star className="h-4 w-4 fill-amber-400" />
                      {rev.rating}
                    </div>
                  </div>
                  <p className="text-sm">&ldquo;{rev.comment}&rdquo;</p>
                  {rev.ownerReply ? (
                    <p className="text-xs text-[#9B6348] dark:text-[#DFAC92]">
                      Your reply: {rev.ownerReply}
                    </p>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write a thank-you reply..."
                        value={replyDrafts[rev.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [rev.id]: e.target.value,
                          }))
                        }
                        className="flex-1 rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3 py-1.5 text-xs"
                      />
                      <button
                        onClick={() => handleReplyReview(rev.id)}
                        className="rounded-full bg-[#231F20] dark:bg-[#C99A7E] px-4 py-1.5 text-xs font-semibold text-white dark:text-[#141112] active:scale-95 transition"
                      >
                        Reply
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
