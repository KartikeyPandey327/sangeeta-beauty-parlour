"use client";

import React, { useState } from "react";
import {
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Clock,
  CalendarCheck,
  Gamepad2,
  Star,
  HelpCircle,
} from "lucide-react";

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: Clock,
    title: "1. Check Live Open / Closed Status",
    description:
      "Look at the top bar anytime to see if Sangeeta Beauty Parlour is currently OPEN or CLOSED, along with the live waiting queue estimate.",
    tip: "This status updates in real time whenever the parlour owner toggles it!",
  },
  {
    icon: Sparkles,
    title: "2. Browse Available Services",
    description:
      "Explore Hair, Facial & Skin, Bridal & Makeup, and Nails & Spa. Each card shows the price in ₹, duration, and whether it is currently available.",
    tip: "Click 'Select for Booking' on any available service to add it to your request.",
  },
  {
    icon: CalendarCheck,
    title: "3. Book & Track Your Assigned Time",
    description:
      "Log in or create your customer account, choose your date and services, and send your request. The owner will assign your exact time slot according to their schedule!",
    tip: "Check 'My History' anytime to see when you took which service.",
  },
  {
    icon: Gamepad2,
    title: "4. Play Games While Waiting",
    description:
      "Relax in our Waiting-Room Arcade with classic Snake and Tetris! They are purely for passing time and having fun while waiting for your turn.",
    tip: "Works with both keyboard arrows and on-screen touch buttons.",
  },
  {
    icon: Star,
    title: "5. Share Public Reviews",
    description:
      "Loved your visit? Leave a star rating and review—it appears immediately for everyone visiting Sangeeta Beauty Parlour.",
    tip: "You can also switch between Light & Dark Mode using the sun/moon icon in the top bar.",
  },
];

export default function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
  const [stepIndex, setStepIndex] = useState(0);

  if (!isOpen) return null;

  const current = STEPS[stepIndex];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#FAF7F2] dark:bg-[#1E1A1B] border border-[#E8D5C4] dark:border-[#3A3032] p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close tutorial"
          className="absolute right-5 top-5 rounded-full p-2 text-[#6B5E5E] hover:bg-[#E8D5C4]/40 dark:text-[#C5B8B8] dark:hover:bg-white/10 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#B57B5E] dark:text-[#DFAC92] mb-4">
          <HelpCircle className="h-4 w-4" />
          First-Time Quick Guide ({stepIndex + 1} of {STEPS.length})
        </div>

        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8D5C4]/60 dark:bg-[#C99A7E]/20 text-[#9B6348] dark:text-[#E5B8A0]">
          <Icon className="h-7 w-7" />
        </div>

        <h3 className="font-serif-display text-2xl font-semibold text-[#231F20] dark:text-[#F5EFE8] mb-3">
          {current.title}
        </h3>

        <p className="text-sm sm:text-base leading-relaxed text-[#524849] dark:text-[#CFC4C0] mb-4">
          {current.description}
        </p>

        <div className="rounded-2xl bg-white/80 dark:bg-black/30 border border-[#E8D5C4]/70 dark:border-[#3A3032] p-3.5 text-xs sm:text-sm text-[#7A5442] dark:text-[#DFAC92] mb-6">
          <span className="font-semibold">Tip:</span> {current.tip}
        </div>

        {/* Progress Dots */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setStepIndex(idx)}
                aria-label={`Go to step ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex
                    ? "w-7 bg-[#C99A7E]"
                    : "w-2 bg-[#D9C8BC] dark:bg-[#443A3B]"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                onClick={() => setStepIndex((s) => s - 1)}
                className="inline-flex items-center gap-1 rounded-full border border-[#D9C8BC] dark:border-[#443A3B] px-4 py-2 text-sm font-medium text-[#231F20] dark:text-[#F5EFE8] hover:bg-black/5 dark:hover:bg-white/5 transition"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>
            )}
            {stepIndex < STEPS.length - 1 ? (
              <button
                onClick={() => setStepIndex((s) => s + 1)}
                className="inline-flex items-center gap-1 rounded-full bg-[#231F20] dark:bg-[#C99A7E] px-5 py-2 text-sm font-medium text-white dark:text-[#1A1516] hover:opacity-90 transition"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setStepIndex(0);
                  onClose();
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#C99A7E] px-5 py-2 text-sm font-semibold text-white hover:opacity-90 transition"
              >
                Got It, Let&apos;s Explore!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
