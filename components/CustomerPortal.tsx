"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Sparkles,
  Clock,
  Calendar,
  HelpCircle,
  Sun,
  Moon,
  User,
  LogOut,
  CheckCircle2,
  XCircle,
  Gamepad2,
  Star,
  MapPin,
  Phone,
  MessageCircle,
  ShieldCheck,
  History,
  Send,
  Scissors,
  Heart,
  Eye,
  EyeOff,
  Languages,
} from "lucide-react";
import { LANGUAGE_LABELS, Language, TRANSLATIONS } from "@/lib/i18n";
import TutorialModal from "./TutorialModal";
import SnakeGame from "./SnakeGame";
import TetrisGame from "./TetrisGame";
import {
  Appointment,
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

export default function CustomerPortal() {
  const [data, setData] = useState<AppState | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState<Language>("en");
  const [tutorialOpen, setTutorialOpen] = useState(false);

  // Auth state
  const [currentUser, setCurrentUser] = useState<SafeCustomer | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [authIdentifier, setAuthIdentifier] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regNotes, setRegNotes] = useState("");
  const [authError, setAuthError] = useState("");

  // Services & Booking state
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [today, setToday] = useState<string>("");
  const [bookingDate, setBookingDate] = useState<string>("");
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingFeedback, setBookingFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Profile notes editing
  const [profileNotes, setProfileNotes] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  // Arcade tab
  const [activeGame, setActiveGame] = useState<"snake" | "tetris">("snake");

  // Reviews form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewService, setReviewService] = useState("Gold Radiance Facial");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");
  const [historyTab, setHistoryTab] = useState<"active" | "past">("active");
  const lastMutationAtRef = useRef<number>(0);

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
      // Ignore transient polling errors
    }
  }, []);

  // Initial load + 2.5s real-time sync polling
  useEffect(() => {
    fetchState(true);
    const interval = setInterval(() => fetchState(false), 2500);
    return () => clearInterval(interval);
  }, [fetchState]);

  // Theme & first-time tutorial check
  useEffect(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    setToday(todayStr);
    setBookingDate(todayStr);

    const savedTheme = localStorage.getItem("sangeeta_theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }

    const savedLang = localStorage.getItem("sangeeta_lang") as Language | null;
    if (savedLang && ["en", "hi", "hinglish"].includes(savedLang)) {
      setLang(savedLang);
    }

    const savedUser = localStorage.getItem("sangeeta_customer");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as SafeCustomer;
        setCurrentUser(parsed);
        setProfileNotes(parsed.skinNotes || "");
      } catch {
        localStorage.removeItem("sangeeta_customer");
      }
    }

    const seenTutorial = localStorage.getItem("sangeeta_tutorial_seen");
    if (!seenTutorial) {
      setTutorialOpen(true);
      localStorage.setItem("sangeeta_tutorial_seen", "1");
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth/customer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "login",
        identifier: authIdentifier,
        password: authPassword,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error || "Login failed");
      return;
    }
    setCurrentUser(json.customer);
    setProfileNotes(json.customer.skinNotes || "");
    localStorage.setItem("sangeeta_customer", JSON.stringify(json.customer));
    setAuthModalOpen(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth/customer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "register",
        name: regName,
        phone: regPhone,
        email: regEmail,
        password: regPassword || "1234",
        skinNotes: regNotes,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error || "Registration failed");
      return;
    }
    setCurrentUser(json.customer);
    setProfileNotes(json.customer.skinNotes || "");
    localStorage.setItem("sangeeta_customer", JSON.stringify(json.customer));
    setAuthModalOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("sangeeta_customer");
  };

  const toggleServiceSelection = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingFeedback(null);

    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (selectedServiceIds.length === 0) {
      setBookingFeedback({
        type: "error",
        text: "Please select at least one available service.",
      });
      return;
    }

    setSubmittingBooking(true);
    lastMutationAtRef.current = Date.now();
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: currentUser.id,
          customerName: currentUser.name,
          customerPhone: currentUser.phone,
          serviceIds: selectedServiceIds,
          requestedDate: bookingDate || today,
          notes: bookingNotes,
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
        setSelectedServiceIds([]);
        setBookingNotes("");
        setHistoryTab("active");
        setBookingFeedback({
          type: "success",
          text: "Appointment request sent to Sangeeta Beauty Parlour! Check 'Active Appointments' below for your assigned time slot.",
        });
      } else {
        const err = await res.json();
        setBookingFeedback({
          type: "error",
          text: err.error || "Could not submit booking.",
        });
      }
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    lastMutationAtRef.current = Date.now();
    setData((prev) =>
      prev
        ? {
            ...prev,
            appointments: prev.appointments.map((a) =>
              a.id === id ? { ...a, status: "Cancelled" } : a
            ),
          }
        : prev
    );
    await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "Cancelled" }),
    });
  };

  const handleSaveProfileNotes = async () => {
    if (!currentUser) return;
    const res = await fetch("/api/auth/customer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "updateProfile",
        customerId: currentUser.id,
        skinNotes: profileNotes,
      }),
    });
    const json = await res.json();
    if (res.ok && json.customer) {
      setCurrentUser(json.customer);
      localStorage.setItem("sangeeta_customer", JSON.stringify(json.customer));
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (!reviewComment.trim()) return;

    lastMutationAtRef.current = Date.now();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: currentUser.id,
        customerName: currentUser.name,
        serviceName: reviewService,
        rating: reviewRating,
        comment: reviewComment,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.review) {
        setData((prev) =>
          prev ? { ...prev, reviews: [json.review, ...prev.reviews] } : prev
        );
      }
      setReviewComment("");
      setReviewRating(5);
      setReviewMsg("Thank you! Your review is now live for everyone to see.");
      setTimeout(() => setReviewMsg(""), 3500);
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] dark:bg-[#141112]">
        <div className="flex flex-col items-center gap-3 text-[#9B6348] dark:text-[#DFAC92]">
          <Sparkles className="h-8 w-8 animate-spin" />
          <p className="text-sm font-medium">Loading Sangeeta Beauty Parlour...</p>
        </div>
      </div>
    );
  }

  const { settings, services, appointments, reviews } = data;
  const activeQueueCount = appointments.filter(
    (a) => a.requestedDate === today && (a.status === "Confirmed" || a.status === "Pending")
  ).length;
  const estimatedWaitMins = activeQueueCount * 15;

  const categories = ["All", "Hair", "Facial & Skin", "Bridal & Makeup", "Nails & Spa"];
  const filteredServices =
    activeCategory === "All"
      ? services
      : services.filter((s) => s.category === activeCategory);

  const selectedServices = services.filter((s) => selectedServiceIds.includes(s.id));
  const selectedTotal = selectedServices.reduce((sum, s) => sum + s.price, 0);

  const userAppointments = currentUser
    ? appointments.filter(
        (a) => a.customerId === currentUser.id || a.customerPhone === currentUser.phone
      )
    : [];

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#141112] text-[#231F20] dark:text-[#F5EFE8]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E8D5C4]/80 dark:border-[#2E2627] bg-[#FAF7F2]/90 dark:bg-[#141112]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C99A7E] text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif-display text-lg sm:text-xl font-bold leading-tight">
                {settings.name}
              </h1>
              <div className="flex items-center gap-2 text-[11px]">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                    settings.isOpen
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      settings.isOpen ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                    }`}
                  />
                  {settings.isOpen ? t.openNow : t.closed}
                </span>
                {settings.isOpen && (
                  <span className="hidden sm:inline text-[#7A6E6F] dark:text-[#A89B9C]">
                    • {activeQueueCount} {t.inQueue} (~{estimatedWaitMins} {t.minWait})
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#524849] dark:text-[#CFC4C0]">
            <a href="#services" className="hover:text-[#B57B5E] transition">
              {t.navServices}
            </a>
            <a href="#book" className="hover:text-[#B57B5E] transition">
              {t.navBook}
            </a>
            <a href="#history" className="hover:text-[#B57B5E] transition">
              {t.navHistory}
            </a>
            <a href="#arcade" className="hover:text-[#B57B5E] transition">
              {t.navArcade}
            </a>
            <a href="#reviews" className="hover:text-[#B57B5E] transition">
              {t.navReviews}
            </a>
          </nav>

          {/* Action Controls */}
          <div className="flex items-center gap-2">
            {/* Translate Toggle */}
            <button
              onClick={cycleLanguage}
              title="Switch Language: English / हिन्दी / Hinglish"
              aria-label="Translate Language"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8D5C4] dark:border-[#3A3032] bg-white/70 dark:bg-[#1E1A1B] px-3 text-xs font-semibold text-[#7A5442] dark:text-[#DFAC92] hover:scale-105 transition"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{LANGUAGE_LABELS[lang]}</span>
            </button>

            {/* Tutorial Icon */}
            <button
              onClick={() => setTutorialOpen(true)}
              title="First-Time User Guide"
              aria-label="Open Tutorial Guide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D5C4] dark:border-[#3A3032] bg-white/70 dark:bg-[#1E1A1B] text-[#7A5442] dark:text-[#DFAC92] hover:scale-105 transition"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle Dark Mode"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D5C4] dark:border-[#3A3032] bg-white/70 dark:bg-[#1E1A1B] text-[#7A5442] dark:text-[#DFAC92] hover:scale-105 transition"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Customer Auth */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <a
                  href="#history"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#EFE7DF] dark:bg-[#262021] px-3.5 py-1.5 text-xs font-semibold"
                >
                  <User className="h-3.5 w-3.5 text-[#B57B5E]" />
                  {currentUser.name.split(" ")[0]}
                </a>
                <button
                  onClick={handleLogout}
                  title="Log Out"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8D5C4] dark:border-[#3A3032] hover:bg-rose-500/10 text-[#6B5E5E] dark:text-[#CFC4C0] transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#231F20] dark:bg-[#C99A7E] px-4 py-2 text-xs font-semibold text-white dark:text-[#141112] hover:opacity-90 transition"
              >
                <User className="h-3.5 w-3.5" />
                {t.customerLogin}
              </button>
            )}

            {/* Owner Link */}
            <Link
              href="/owner"
              className="inline-flex items-center gap-1 rounded-full border border-[#C99A7E] px-3 py-1.5 text-xs font-semibold text-[#9B6348] dark:text-[#DFAC92] hover:bg-[#C99A7E]/10 transition"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.owner}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E8D5C4]/60 dark:border-[#2E2627]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EFE7DF] dark:bg-[#241E1F] px-3.5 py-1.5 text-xs font-semibold text-[#9B6348] dark:text-[#DFAC92]">
              <Sparkles className="h-3.5 w-3.5" />
              {settings.tagline}
            </div>

            <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              {t.heroTitlePrefix}{" "}
              <span className="text-[#B57B5E] dark:text-[#DFAC92]">
                Sangeeta Beauty Parlour
              </span>
            </h2>

            <p className="max-w-2xl text-base sm:text-lg text-[#5E5253] dark:text-[#C5B8B8] leading-relaxed">
              {t.heroDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#book"
                className="inline-flex items-center gap-2 rounded-full bg-[#C99A7E] px-6 py-3 text-sm font-semibold text-white shadow-md hover:opacity-90 transition"
              >
                <Calendar className="h-4 w-4" />
                {t.bookYourVisit}
              </a>
              <a
                href="#services"
                className="inline-flex items-center gap-2 rounded-full border border-[#D9C8BC] dark:border-[#3A3032] px-6 py-3 text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition"
              >
                {t.exploreServices}
              </a>
              <button
                onClick={() => setTutorialOpen(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9B6348] dark:text-[#DFAC92] hover:underline px-2 py-2"
              >
                <HelpCircle className="h-4 w-4" />
                {t.howItWorks}
              </button>
            </div>
          </div>

          {/* Live Status Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-6 sm:p-7 shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7A6E6F] dark:text-[#A89B9C]">
                  {t.liveStatusTitle}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    settings.isOpen
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      settings.isOpen ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                    }`}
                  />
                  {settings.isOpen ? t.weAreOpen : t.currentlyClosed}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#141112] p-4">
                  <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                    {t.todaysQueue}
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    {settings.isOpen ? `${activeQueueCount} ${t.visits}` : t.paused}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#141112] p-4">
                  <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                    {t.estWaitTime}
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    {settings.isOpen ? `~${estimatedWaitMins}m` : "—"}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-[#524849] dark:text-[#CFC4C0] pt-1">
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#C99A7E]" />
                  <span>{settings.openingHours}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#C99A7E]" />
                  <span>{settings.address}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <span>
                    <strong>{avgRating} / 5.0</strong> from {reviews.length} public reviews
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services & Availability */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B57B5E] dark:text-[#DFAC92]">
              {t.menuSubtitle}
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold mt-1">
              {t.availableServicesHeading}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat
                    ? "bg-[#231F20] dark:bg-[#C99A7E] text-white dark:text-[#141112]"
                    : "bg-white dark:bg-[#1D1819] border border-[#E8D5C4] dark:border-[#3A3032] hover:border-[#C99A7E]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredServices.map((srv) => {
            const isSelected = selectedServiceIds.includes(srv.id);
            return (
              <div
                key={srv.id}
                className={`flex flex-col justify-between rounded-3xl border p-5 transition ${
                  isSelected
                    ? "border-[#C99A7E] bg-[#FFFDF9] dark:bg-[#241C1D] ring-2 ring-[#C99A7E]/30"
                    : "border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819]"
                } ${!srv.available ? "opacity-65" : ""}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9B6348] dark:text-[#DFAC92]">
                      {srv.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        srv.available
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-stone-500/15 text-stone-600 dark:text-stone-400"
                      }`}
                    >
                      {srv.available ? t.available : t.unavailable}
                    </span>
                  </div>

                  <h3 className="font-serif-display text-xl font-semibold mb-1.5">
                    {srv.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#6B5E5E] dark:text-[#B8ACAC] mb-4">
                    {srv.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F0E6DC] dark:border-[#2E2627]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-lg font-bold">₹{srv.price}</span>
                    <span className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                      {srv.durationMins} mins
                    </span>
                  </div>
                  <button
                    disabled={!srv.available}
                    onClick={() => toggleServiceSelection(srv.id)}
                    className={`w-full rounded-full py-2 text-xs font-semibold transition ${
                      !srv.available
                        ? "bg-stone-200 dark:bg-stone-800 text-stone-500 cursor-not-allowed"
                        : isSelected
                        ? "bg-[#C99A7E] text-white"
                        : "bg-[#EFE7DF] dark:bg-[#2A2325] hover:bg-[#E8D5C4] dark:hover:bg-[#3A3032]"
                    }`}
                  >
                    {!srv.available
                      ? t.currentlyUnavailable
                      : isSelected
                      ? t.selectedForBooking
                      : t.selectForBooking}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Send Appointment Request */}
      <section
        id="book"
        className="border-y border-[#E8D5C4]/60 dark:border-[#2E2627] bg-white/60 dark:bg-[#181415]"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B57B5E] dark:text-[#DFAC92]">
              {t.bookingSubtitle}
            </p>
            <h2 className="font-serif-display text-3xl font-bold">
              {t.bookingHeading}
            </h2>
            <p className="text-sm text-[#5E5253] dark:text-[#C5B8B8] leading-relaxed">
              {t.bookingDesc}
            </p>

            {!settings.isOpen && (
              <div className="rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-4 text-xs text-rose-800 dark:text-rose-200">
                The parlour is currently <strong>Closed</strong>. You can still send a
                request for an upcoming date and we will confirm your slot when we open!
              </div>
            )}

            {/* Selected Summary */}
            <div className="rounded-2xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#1D1819] p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7A6E6F]">
                Selected Services ({selectedServices.length})
              </p>
              {selectedServices.length === 0 ? (
                <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                  Click any available service above to add it here.
                </p>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {selectedServices.map((s) => (
                    <li key={s.id} className="flex justify-between">
                      <span>{s.name}</span>
                      <span className="font-semibold">₹{s.price}</span>
                    </li>
                  ))}
                  <li className="flex justify-between border-t border-[#E8D5C4] dark:border-[#3A3032] pt-2 font-bold">
                    <span>Estimated Total</span>
                    <span>₹{selectedTotal}</span>
                  </li>
                </ul>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleBookSubmit}
              className="rounded-3xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-6 sm:p-8 shadow-lg space-y-5"
            >
              {!currentUser && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#FAF7F2] dark:bg-[#141112] border border-[#E8D5C4] dark:border-[#3A3032] p-4">
                  <div className="text-xs">
                    <p className="font-semibold text-sm">Sign in to send your request</p>
                    <p className="text-[#7A6E6F] dark:text-[#A89B9C]">
                      So we can save your visit history and show your assigned time.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab("login");
                        setAuthModalOpen(true);
                      }}
                      className="rounded-full bg-[#C99A7E] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab("register");
                        setAuthModalOpen(true);
                      }}
                      className="rounded-full border border-[#D9C8BC] dark:border-[#3A3032] px-4 py-2 text-xs font-semibold"
                    >
                      Create Account
                    </button>
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C99A7E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={currentUser ? currentUser.name : "Please log in first"}
                    className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2]/60 dark:bg-[#141112]/60 px-3.5 py-2.5 text-sm text-[#7A6E6F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Special Notes / Preferences (optional)
                </label>
                <textarea
                  rows={3}
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="E.g. Prefer afternoon slot, sensitive skin, bridal trial..."
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C99A7E]"
                />
              </div>

              {bookingFeedback && (
                <div
                  className={`rounded-2xl p-3.5 text-xs font-medium flex items-center gap-2 ${
                    bookingFeedback.type === "success"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  {bookingFeedback.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0" />
                  )}
                  {bookingFeedback.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submittingBooking}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#231F20] dark:bg-[#C99A7E] py-3.5 text-sm font-semibold text-white dark:text-[#141112] hover:opacity-90 disabled:opacity-50 transition"
              >
                <Send className="h-4 w-4" />
                {submittingBooking ? t.sendingRequest : t.sendRequestBtn}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Customer Visit History ("When They Did What") & Active Requests */}
      <section id="history" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B57B5E] dark:text-[#DFAC92]">
              {t.historySubtitle}
            </p>
            <h2 className="font-serif-display text-3xl font-bold mt-1 flex items-center gap-2">
              <History className="h-7 w-7 text-[#C99A7E]" />
              {t.historyHeading}
            </h2>
          </div>
        </div>

        {!currentUser ? (
          <div className="rounded-3xl border border-dashed border-[#D9C8BC] dark:border-[#3A3032] p-10 text-center space-y-4">
            <p className="text-sm text-[#6B5E5E] dark:text-[#C5B8B8]">
              Log in to view your assigned appointment times and full history of{" "}
              <strong>when you did what</strong> at Sangeeta Beauty Parlour.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => {
                  setAuthTab("login");
                  setAuthModalOpen(true);
                }}
                className="rounded-full bg-[#C99A7E] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setAuthTab("register");
                  setAuthModalOpen(true);
                }}
                className="rounded-full border border-[#D9C8BC] dark:border-[#3A3032] px-5 py-2.5 text-xs font-semibold"
              >
                Create Account
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Appointments & Separated Visit History */}
            <div className="lg:col-span-8 space-y-5">
              {(() => {
                const activeList = userAppointments.filter(
                  (a) =>
                    a.status === "Pending" ||
                    a.status === "Confirmed" ||
                    a.status === "Rescheduled"
                );
                const pastList = userAppointments.filter(
                  (a) => a.status === "Completed" || a.status === "Cancelled"
                );
                const visibleList = historyTab === "active" ? activeList : pastList;

                return (
                  <>
                    <div className="inline-flex rounded-full border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-1">
                      <button
                        onClick={() => setHistoryTab("active")}
                        className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                          historyTab === "active"
                            ? "bg-[#231F20] dark:bg-[#C99A7E] text-white dark:text-[#141112]"
                            : "text-[#6B5E5E] dark:text-[#CFC4C0]"
                        }`}
                      >
                        {t.activeUpcoming} ({activeList.length})
                      </button>
                      <button
                        onClick={() => setHistoryTab("past")}
                        className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                          historyTab === "past"
                            ? "bg-[#231F20] dark:bg-[#C99A7E] text-white dark:text-[#141112]"
                            : "text-[#6B5E5E] dark:text-[#CFC4C0]"
                        }`}
                      >
                        {t.pastVisitHistory} ({pastList.length})
                      </button>
                    </div>

                    {visibleList.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#D9C8BC] dark:border-[#3A3032] p-8 text-center text-sm text-[#7A6E6F]">
                        {historyTab === "active"
                          ? "No active or upcoming appointments. Book a service above!"
                          : "No completed or cancelled visits yet."}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {visibleList.map((apt) => (
                          <div
                            key={apt.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1D1819] p-5 shadow-sm"
                          >
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    apt.status === "Confirmed"
                                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                      : apt.status === "Pending"
                                      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                      : apt.status === "Completed"
                                      ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                                      : apt.status === "Rescheduled"
                                      ? "bg-purple-500/15 text-purple-700 dark:text-purple-300"
                                      : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                  }`}
                                >
                                  {apt.status}
                                </span>
                                <span className="text-xs font-medium text-[#7A6E6F] dark:text-[#A89B9C]">
                                  Date: {apt.requestedDate}
                                </span>
                                <span className="text-xs font-semibold text-[#9B6348] dark:text-[#DFAC92]">
                                  •{" "}
                                  {apt.assignedTime
                                    ? `Time: ${apt.assignedTime}`
                                    : apt.status === "Cancelled"
                                    ? "Cancelled"
                                    : "Waiting for Owner to Assign Time"}
                                </span>
                              </div>

                              <h4 className="font-semibold text-base">
                                {apt.serviceNames.join(" + ")}
                              </h4>
                              {apt.notes && (
                                <p className="text-xs text-[#6B5E5E] dark:text-[#B8ACAC]">
                                  Note: {apt.notes}
                                </p>
                              )}
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                              <span className="text-base font-bold">₹{apt.totalPrice}</span>
                              {(apt.status === "Pending" ||
                                apt.status === "Confirmed" ||
                                apt.status === "Rescheduled") && (
                                <button
                                  onClick={() => handleCancelAppointment(apt.id)}
                                  className="rounded-full border border-rose-300 dark:border-rose-800 px-3.5 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 active:scale-95 transition"
                                >
                                  Cancel Request
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Customer Profile & Skin Notes */}
            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFE7DF] dark:bg-[#2A2325] text-[#9B6348] dark:text-[#DFAC92] font-bold">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{currentUser.name}</h3>
                    <p className="text-xs text-[#7A6E6F] dark:text-[#A89B9C]">
                      {currentUser.phone} • {userAppointments.length} total visits
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Saved Skin / Hair Preferences
                  </label>
                  <textarea
                    rows={3}
                    value={profileNotes}
                    onChange={(e) => setProfileNotes(e.target.value)}
                    placeholder="Add allergies, skin type, or favourite stylist..."
                    className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] p-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#C99A7E]"
                  />
                </div>

                <button
                  onClick={handleSaveProfileNotes}
                  className="w-full rounded-full bg-[#231F20] dark:bg-[#C99A7E] py-2 text-xs font-semibold text-white dark:text-[#141112]"
                >
                  {profileSaved ? "✓ Preferences Saved" : "Save Preferences"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Waiting-Room Arcade (Time-Pass Games Only) */}
      <section
        id="arcade"
        className="border-y border-[#E8D5C4]/60 dark:border-[#2E2627] bg-white/60 dark:bg-[#181415]"
      >
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFE7DF] dark:bg-[#241E1F] px-3.5 py-1 text-xs font-semibold text-[#9B6348] dark:text-[#DFAC92] mb-3">
            <Gamepad2 className="h-4 w-4" />
            {t.arcadeBadge}
          </div>
          <h2 className="font-serif-display text-3xl font-bold mb-2">
            {t.arcadeHeading}
          </h2>
          <p className="text-sm text-[#6B5E5E] dark:text-[#B8ACAC] max-w-xl mx-auto mb-6">
            {t.arcadeDesc}
          </p>

          <div className="inline-flex rounded-full border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-1 mb-8">
            <button
              onClick={() => setActiveGame("snake")}
              className={`rounded-full px-6 py-2 text-xs font-semibold transition ${
                activeGame === "snake"
                  ? "bg-[#C99A7E] text-white"
                  : "text-[#6B5E5E] dark:text-[#CFC4C0]"
              }`}
            >
              🐍 Classic Snake
            </button>
            <button
              onClick={() => setActiveGame("tetris")}
              className={`rounded-full px-6 py-2 text-xs font-semibold transition ${
                activeGame === "tetris"
                  ? "bg-[#C99A7E] text-white"
                  : "text-[#6B5E5E] dark:text-[#CFC4C0]"
              }`}
            >
              🧱 Classic Tetris
            </button>
          </div>

          <div className="mx-auto max-w-md rounded-3xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-6 shadow-lg">
            {activeGame === "snake" ? <SnakeGame /> : <TetrisGame />}
          </div>
        </div>
      </section>

      {/* Portfolio Gallery & Public Customer Reviews */}
      <section id="reviews" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 space-y-12">
        {/* Signature Lookbook */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B57B5E] dark:text-[#DFAC92]">
            Our Signature Craft
          </p>
          <h2 className="font-serif-display text-3xl font-bold mt-1 mb-6">
            Parlour Lookbook
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Royal Bridal Glow",
                tag: "Bridal & Makeup",
                grad: "from-[#E8C5B0] to-[#C99A7E]",
              },
              {
                title: "Glass-Skin Gold Facial",
                tag: "Facial & Skin",
                grad: "from-[#F2DFC6] to-[#D4A77D]",
              },
              {
                title: "Silky Keratin Spa",
                tag: "Hair Care",
                grad: "from-[#DFC7C1] to-[#B08378]",
              },
              {
                title: "Rose-Gold Gel Nails",
                tag: "Nails & Spa",
                grad: "from-[#EBD4CE] to-[#C28D85]",
              },
            ].map((item) => (
              <div
                key={item.title}
                className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${item.grad} p-6 text-white shadow-md min-h-[160px] flex flex-col justify-between`}
              >
                <Scissors className="h-6 w-6 opacity-80" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider opacity-90">
                    {item.tag}
                  </p>
                  <h3 className="font-serif-display text-xl font-bold">{item.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Public Reviews */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B57B5E] dark:text-[#DFAC92]">
                  {t.reviewsSubtitle}
                </p>
                <h2 className="font-serif-display text-3xl font-bold mt-1">
                  {t.reviewsHeading} ({reviews.length})
                </h2>
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl bg-amber-500/15 px-3.5 py-2 text-amber-700 dark:text-amber-300 font-bold">
                <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                {avgRating}
              </div>
            </div>

            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-sm">{rev.customerName}</h4>
                      <p className="text-[11px] text-[#7A6E6F] dark:text-[#A89B9C]">
                        {rev.serviceName} • {rev.createdAt}
                      </p>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-stone-300 dark:text-stone-700"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#4A4041] dark:text-[#D7CDCA] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  {rev.ownerReply && (
                    <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#141112] border-l-2 border-[#C99A7E] px-3.5 py-2 text-xs text-[#6B5E5E] dark:text-[#C5B8B8]">
                      <span className="font-semibold text-[#9B6348] dark:text-[#DFAC92]">
                        Reply from Sangeeta Beauty Parlour:
                      </span>{" "}
                      {rev.ownerReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Submit Public Review Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmitReview}
              className="rounded-3xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#1D1819] p-6 shadow-lg space-y-4 sticky top-24"
            >
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-[#C99A7E]" />
                <h3 className="font-serif-display text-2xl font-bold">
                  {t.shareExperience}
                </h3>
              </div>
              <p className="text-xs text-[#6B5E5E] dark:text-[#B8ACAC]">
                Your review will be published immediately and visible to everyone visiting
                our website.
              </p>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= reviewRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-stone-300 dark:text-stone-700"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Service Taken
                </label>
                <select
                  value={reviewService}
                  onChange={(e) => setReviewService(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] px-3 py-2 text-sm"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Your Review</label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Tell everyone how your visit went..."
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#141112] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C99A7E]"
                />
              </div>

              {reviewMsg && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {reviewMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-full bg-[#C99A7E] py-3 text-sm font-semibold text-white hover:opacity-90 transition"
              >
                {currentUser ? t.publishReview : t.loginToReview}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E8D5C4] dark:border-[#2E2627] bg-white dark:bg-[#1A1516] py-10">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-[#6B5E5E] dark:text-[#B8ACAC]">
          <div>
            <p className="font-serif-display text-base font-bold text-[#231F20] dark:text-[#F5EFE8]">
              {settings.name}
            </p>
            <p className="mt-1">
              {settings.address} • {settings.phone}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`https://wa.me/${settings.whatsapp}?text=Hi%20Sangeeta%20Beauty%20Parlour!%20I%20would%20like%20to%20enquire%20about%20an%20appointment.`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
            >
              <MessageCircle className="h-4 w-4" />
              {t.chatWhatsApp}
            </a>
            <Link href="/owner" className="font-semibold hover:underline">
              Owner Portal →
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Quick Button */}
      <a
        href={`https://wa.me/${settings.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl hover:scale-105 transition"
      >
        <Phone className="h-5 w-5" />
      </a>

      {/* Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-3xl border border-[#E8D5C4] dark:border-[#3A3032] bg-[#FAF7F2] dark:bg-[#1E1A1B] p-6 sm:p-8 shadow-2xl">
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute right-5 top-5 rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10"
            >
              ✕
            </button>

            <h3 className="font-serif-display text-2xl font-bold mb-1">
              Customer Account
            </h3>
            <p className="text-xs text-[#6B5E5E] dark:text-[#B8ACAC] mb-5">
              Sign in or create a new account to book appointments, track your visit
              history, and post reviews.
            </p>

            <div className="flex gap-2 mb-4 border-b border-[#E8D5C4] dark:border-[#3A3032] pb-2 text-xs font-semibold">
              <button
                onClick={() => {
                  setAuthTab("login");
                  setAuthError("");
                }}
                className={`px-3 py-1 rounded-full ${
                  authTab === "login"
                    ? "bg-[#231F20] dark:bg-[#C99A7E] text-white dark:text-[#141112]"
                    : ""
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setAuthTab("register");
                  setAuthError("");
                }}
                className={`px-3 py-1 rounded-full ${
                  authTab === "register"
                    ? "bg-[#231F20] dark:bg-[#C99A7E] text-white dark:text-[#141112]"
                    : ""
                }`}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <p className="mb-3 rounded-xl bg-rose-500/15 p-2.5 text-xs text-rose-600 dark:text-rose-300">
                {authError}
              </p>
            )}

            {authTab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-3">
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Phone number or email"
                  value={authIdentifier}
                  onChange={(e) => setAuthIdentifier(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#141112] px-3.5 py-2.5 text-sm"
                />
                <div className="relative">
                  <input
                    type={showAuthPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#141112] px-3.5 py-2.5 pr-11 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPassword((s) => !s)}
                    aria-label={showAuthPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6E6F] hover:text-[#231F20] dark:hover:text-white"
                  >
                    {showAuthPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-[#7A6E6F] dark:text-[#A89B9C]">
                  You will stay signed in on this device automatically.
                </p>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#231F20] dark:bg-[#C99A7E] py-2.5 text-sm font-semibold text-white dark:text-[#141112]"
                >
                  Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Full Name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#141112] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="Phone Number"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#141112] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="Email (optional)"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#141112] px-3.5 py-2.5 text-sm"
                />
                <div className="relative">
                  <input
                    type={showRegPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    placeholder="Create Password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#141112] px-3.5 py-2.5 pr-11 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((s) => !s)}
                    aria-label={showRegPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6E6F] hover:text-[#231F20] dark:hover:text-white"
                  >
                    {showRegPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Skin / Hair notes (optional)"
                  value={regNotes}
                  onChange={(e) => setRegNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#E8D5C4] dark:border-[#3A3032] bg-white dark:bg-[#141112] px-3.5 py-2.5 text-sm"
                />
                <p className="text-[11px] text-[#7A6E6F] dark:text-[#A89B9C]">
                  You will stay signed in on this device automatically.
                </p>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#231F20] dark:bg-[#C99A7E] py-2.5 text-sm font-semibold text-white dark:text-[#141112]"
                >
                  Create Account
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* First-Time Tutorial Modal */}
      <TutorialModal isOpen={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </div>
  );
}
