"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";

interface Slot {
  id: string;
  mentorName: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  isBooked: boolean;
  isBlocked: boolean;
}

const COUNTRY_CODES = [
  { code: "+968", label: "Oman (+968)" },
  { code: "+92", label: "Pakistan (+92)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+966", label: "Saudi Arabia (+966)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+1", label: "USA / Canada (+1)" },
];

const CLASSES = [
  { value: "9th", label: "9th Class", sub: "SSC Part I" },
  { value: "10th", label: "10th Class", sub: "SSC Part II" },
  { value: "11th", label: "11th Class", sub: "HSSC Part I" },
  { value: "12th", label: "12th Class", sub: "HSSC Part II" },
];

const STREAMS = [
  { value: "Pre-Med", label: "Pre-Medical", sub: "Biology, Chemistry, Physics" },
  { value: "CompSci", label: "Computer Science (ICS)", sub: "CS, Math, Physics/Stats" },
  { value: "Pre-Engg", label: "Pre-Engineering", sub: "Math, Physics, Chemistry" },
];

const MENTOR_OPTIONS = [
  {
    value: "Hamza Ali",
    label: "Hamza Ali (Engineering & Tech)",
    sub: "GIKI BS CS • Pre-Engg & ICS",
  },
  {
    value: "Aleena Mohsin",
    label: "Aleena Mohsin (Medical & International)",
    sub: "Bukhara Medical Univ • Pre-Med & Abroad",
  },
  {
    value: "General / Undecided",
    label: "General / Undecided",
    sub: "Show all available mentor slots",
  },
];

const REGIONS = ["Pakistan", "Abroad", "Both"] as const;

export function BookingFlowClient({ user }: { user: SessionPayload }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 form state
  const [fullName, setFullName] = useState(user.fullName);
  const [countryCode, setCountryCode] = useState("+968");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [stream, setStream] = useState("");
  const [percentageObtained, setPercentageObtained] = useState("");
  const [preferredMentor, setPreferredMentor] = useState("General / Undecided");
  const [targetRegion, setTargetRegion] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  // Step 2 calendar & slot state
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Step 3 confirmation state
  const [confirmedBooking, setConfirmedBooking] = useState<{
    trackingCode: string;
    mentorName: string;
    slot: Slot;
    whatsappGroupLink: string;
  } | null>(null);

  const loadSlots = async (mentorFilter: string) => {
    setLoadingSlots(true);
    try {
      const q =
        mentorFilter && mentorFilter !== "General / Undecided"
          ? `?mentor=${encodeURIComponent(mentorFilter)}`
          : "";
      const res = await fetch(`/api/slots${q}`);
      const data = await res.json();
      const loaded: Slot[] = data.slots || [];
      setSlots(loaded);

      // Auto-select first date with an available slot
      const firstAvail = loaded.find((s) => !s.isBooked && !s.isBlocked);
      if (firstAvail) {
        setSelectedDate(firstAvail.date);
        const [y, m] = firstAvail.date.split("-").map(Number);
        setCalMonth(new Date(y, m - 1, 1));
      } else if (loaded[0]) {
        setSelectedDate(loaded[0].date);
      }
    } catch {
      setSubmitError("Unable to load availability calendar.");
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (step === 2) {
      loadSlots(preferredMentor);
    }
  }, [step, preferredMentor]);

  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const pct = Number(percentageObtained);
    if (!fullName.trim()) return setFormError("Full name is required.");
    if (!phoneDigits.trim() || phoneDigits.trim().length < 6) {
      return setFormError("Please enter a valid WhatsApp phone number.");
    }
    if (!studentClass) return setFormError("Please select your current class/grade.");
    if (!stream) return setFormError("Please select your educational stream.");
    if (!percentageObtained || Number.isNaN(pct) || pct < 0 || pct > 100) {
      return setFormError("Please enter a valid percentage between 0 and 100.");
    }
    if (!targetRegion) return setFormError("Please select your target study region.");
    setStep(2);
  };

  // Group slots by YYYY-MM-DD
  const slotsByDate = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const s of slots) {
      const arr = map.get(s.date) ?? [];
      arr.push(s);
      map.set(s.date, arr);
    }
    return map;
  }, [slots]);

  const calendarDays = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (null | { dateStr: string; day: number })[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        d
      ).padStart(2, "0")}`;
      cells.push({ dateStr, day: d });
    }
    return cells;
  }, [calMonth]);

  const daySlots = selectedDate ? slotsByDate.get(selectedDate) ?? [] : [];

  const handleConfirmBooking = async () => {
    if (!selectedSlotId) return;
    setSubmitting(true);
    setSubmitError("");

    try {
      const cleanPhone = `${countryCode}${phoneDigits.replace(/[^0-9]/g, "")}`;
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotId: selectedSlotId,
          fullName: fullName.trim(),
          studentClass,
          stream,
          percentageObtained: Number(percentageObtained),
          whatsappNumber: cleanPhone,
          targetRegion,
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Could not lock slot.");
        setSelectedSlotId("");
        await loadSlots(preferredMentor);
        setSubmitting(false);
        return;
      }

      setConfirmedBooking({
        trackingCode: data.booking.trackingCode,
        mentorName: data.booking.mentorName,
        slot: data.booking.slot,
        whatsappGroupLink: data.whatsappGroupLink,
      });
      setStep(3);
    } catch {
      setSubmitError("Network error while confirming booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1150px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Stepper Header */}
      <div className="mb-10 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#01FF01]">
              [100% FREE CONSULTATION FUNNEL]
            </div>
            <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold uppercase">
              Book Your 1-on-1 Session
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] hover:text-[#01FF01]"
          >
            My Dashboard →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {[
            { n: 1, label: "Academic Profile" },
            { n: 2, label: "Live Slot Picker" },
            { n: 3, label: "Ticket & WhatsApp" },
          ].map((item) => (
            <div
              key={item.n}
              className={`border px-3 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                step === item.n
                  ? "border-[#01FF01] bg-[#01FF01] font-bold text-[#0A0A0A]"
                  : step > item.n
                  ? "border-[#01FF01]/50 bg-[#01FF01]/10 text-[#01FF01]"
                  : "border-[var(--border-hairline)] text-[var(--text-muted)]"
              }`}
            >
              0{item.n} // {item.label}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1: PRE-BOOKING ACADEMIC & CONTACT FORM */}
        {step === 1 && (
          <motion.form
            key="step-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            onSubmit={handleStep1Continue}
            className="space-y-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-10"
          >
            {formError && (
              <div className="border border-red-500/60 bg-red-500/10 p-4 font-mono text-xs text-red-400">
                {formError}
              </div>
            )}

            {/* Contact Row */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 text-sm outline-none focus:border-[#01FF01]"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Email Address (Account)
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)]/60 px-4 py-3 text-sm text-[var(--text-muted)] cursor-not-allowed"
                />
              </div>
            </div>

            {/* WhatsApp Number */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  WhatsApp Number (Required) *
                </label>
                <div className="flex">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="border border-r-0 border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-3 font-mono text-xs outline-none focus:border-[#01FF01]"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    required
                    value={phoneDigits}
                    onChange={(e) => setPhoneDigits(e.target.value)}
                    placeholder="9123 4567"
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 text-sm outline-none focus:border-[#01FF01]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Recent Exam Percentage (%) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  required
                  value={percentageObtained}
                  onChange={(e) => setPercentageObtained(e.target.value)}
                  placeholder="e.g., 88.5"
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 text-sm outline-none focus:border-[#01FF01]"
                />
              </div>
            </div>

            {/* Current Class */}
            <div className="space-y-3">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Current Class / Grade *
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {CLASSES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setStudentClass(c.value)}
                    className={`border p-4 text-left transition-all ${
                      studentClass === c.value
                        ? "border-[#01FF01] bg-[#01FF01]/10"
                        : "border-[var(--border-hairline)] bg-[var(--bg-primary)] hover:border-[#01FF01]/50"
                    }`}
                  >
                    <div className="font-mono text-xs font-bold uppercase text-[#01FF01]">
                      {c.sub}
                    </div>
                    <div className="mt-1 text-sm font-bold">{c.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Stream */}
            <div className="space-y-3">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Educational Background / Stream *
              </label>
              <div className="grid gap-3 md:grid-cols-3">
                {STREAMS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setStream(s.value)}
                    className={`border p-4 text-left transition-all ${
                      stream === s.value
                        ? "border-[#01FF01] bg-[#01FF01]/10"
                        : "border-[var(--border-hairline)] bg-[var(--bg-primary)] hover:border-[#01FF01]/50"
                    }`}
                  >
                    <div className="text-sm font-bold">{s.label}</div>
                    <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                      {s.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred Mentor */}
            <div className="space-y-3">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Preferred Mentor / Track *
              </label>
              <div className="grid gap-3 md:grid-cols-3">
                {MENTOR_OPTIONS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setPreferredMentor(m.value)}
                    className={`border p-4 text-left transition-all ${
                      preferredMentor === m.value
                        ? "border-[#01FF01] bg-[#01FF01]/10"
                        : "border-[var(--border-hairline)] bg-[var(--bg-primary)] hover:border-[#01FF01]/50"
                    }`}
                  >
                    <div className="text-sm font-bold">{m.label}</div>
                    <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                      {m.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Target Region & Questions */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Target Study Region *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {REGIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTargetRegion(r)}
                      className={`border py-3 font-mono text-xs uppercase tracking-wider transition-all ${
                        targetRegion === r
                          ? "border-[#01FF01] bg-[#01FF01] font-bold text-[#0A0A0A]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-primary)] hover:border-[#01FF01]/50"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Specific Doubts / Questions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Confused between NUST CS vs GIKI, or MBBS in Georgia/Uzbekistan..."
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 text-sm outline-none focus:border-[#01FF01]"
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-[var(--border-hairline)] pt-6">
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-[#01FF01] px-8 py-4 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] transition-transform hover:-translate-y-0.5"
              >
                <span>Unlock Availability Calendar</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.form>
        )}

        {/* STEP 2: INTERACTIVE CALENDAR & REAL-TIME SLOT LOCKING */}
        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] hover:text-[#01FF01]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Edit Academic Details
              </button>
              <div className="font-mono text-xs uppercase tracking-wider">
                FILTER:{" "}
                <span className="text-[#01FF01] font-bold">{preferredMentor}</span>
              </div>
            </div>

            {submitError && (
              <div className="border border-red-500/60 bg-red-500/10 p-4 font-mono text-xs text-red-400">
                {submitError}
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
              {/* Calendar Grid */}
              <div className="lg:col-span-7 border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-wider">
                    <CalendarIcon className="h-4 w-4 text-[#01FF01]" />
                    <span>
                      {calMonth.toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCalMonth(
                          new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1)
                        )
                      }
                      className="border border-[var(--border-hairline)] p-2 hover:border-[#01FF01]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCalMonth(
                          new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1)
                        )
                      }
                      className="border border-[var(--border-hairline)] p-2 hover:border-[#01FF01]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                    <div key={d} className="py-1">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {calendarDays.map((cell, idx) => {
                    if (!cell) return <div key={`empty-${idx}`} />;
                    const list = slotsByDate.get(cell.dateStr) ?? [];
                    const hasOpen = list.some((s) => !s.isBooked && !s.isBlocked);
                    const hasAny = list.length > 0;
                    const isSelected = selectedDate === cell.dateStr;

                    return (
                      <button
                        key={cell.dateStr}
                        type="button"
                        disabled={!hasAny}
                        onClick={() => {
                          setSelectedDate(cell.dateStr);
                          setSelectedSlotId("");
                        }}
                        className={`relative flex h-12 flex-col items-center justify-center border font-mono text-xs transition-all ${
                          isSelected
                            ? "border-[#01FF01] bg-[#01FF01] font-bold text-[#0A0A0A]"
                            : hasOpen
                            ? "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[#01FF01]"
                            : hasAny
                            ? "border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 text-[var(--text-muted)]"
                            : "border-transparent text-[var(--text-muted)]/35 cursor-not-allowed"
                        }`}
                      >
                        <span>{cell.day}</span>
                        {hasOpen && !isSelected && (
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#01FF01]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[var(--border-hairline)] pt-3 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#01FF01]" /> Available Slots
                  </span>
                  <span>• Times shown in Muscat (AST)</span>
                </div>
              </div>

              {/* Time Slots Panel */}
              <div className="lg:col-span-5 flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5">
                <div>
                  <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider">
                      {selectedDate ? `SLOTS FOR ${selectedDate}` : "SELECT A DATE"}
                    </span>
                    <Clock className="h-4 w-4 text-[#01FF01]" />
                  </div>

                  {loadingSlots ? (
                    <div className="py-12 text-center font-mono text-xs text-[var(--text-muted)]">
                      LOADING LIVE AVAILABILITY...
                    </div>
                  ) : daySlots.length === 0 ? (
                    <div className="py-12 text-center font-mono text-xs text-[var(--text-muted)]">
                      No active slots on this date. Pick a date with a green dot.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                      {daySlots.map((slot) => {
                        const locked = slot.isBooked;
                        const active = selectedSlotId === slot.id;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={locked}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={`w-full border p-3.5 text-left transition-all ${
                              locked
                                ? "border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 opacity-55 cursor-not-allowed"
                                : active
                                ? "border-[#01FF01] bg-[#01FF01]/15"
                                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[#01FF01]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-mono text-xs font-bold ${
                                  locked ? "line-through text-[var(--text-muted)]" : ""
                                }`}
                              >
                                {slot.startTime} — {slot.endTime}
                              </span>
                              {locked ? (
                                <span className="inline-flex items-center gap-1 border border-red-500/40 bg-red-500/10 px-2 py-0.5 font-mono text-[10px] uppercase text-red-400">
                                  <Lock className="h-3 w-3" /> BOOKED / UNAVAILABLE
                                </span>
                              ) : active ? (
                                <span className="bg-[#01FF01] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0A0A0A]">
                                  SELECTED
                                </span>
                              ) : (
                                <span className="font-mono text-[10px] uppercase text-[#01FF01]">
                                  OPEN
                                </span>
                              )}
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                              Mentor: {slot.mentorName}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!selectedSlotId || submitting}
                  onClick={handleConfirmBooking}
                  className="mt-6 flex w-full items-center justify-center gap-2 bg-[#01FF01] py-4 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] transition-transform hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {submitting ? "LOCKING SLOT..." : "CONFIRM FREE CONSULTATION"}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* STEP 3: CONFIRMATION TICKET & DYNAMIC WHATSAPP INVITE */}
        {step === 3 && confirmedBooking && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* Confirmation Ticket */}
            <div className="border border-[#01FF01] bg-[var(--bg-surface)] p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-7 w-7 text-[#01FF01]" />
                  <div>
                    <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01]">
                      SLOT LOCKED &amp; REQUEST SUBMITTED
                    </div>
                    <h2 className="font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold uppercase">
                      Consultation Ticket
                    </h2>
                  </div>
                </div>
                <div className="border border-[#01FF01] bg-[#01FF01] px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A]">
                  ID: {confirmedBooking.trackingCode}
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    ASSIGNED MENTOR
                  </div>
                  <div className="mt-1 font-bold">{confirmedBooking.mentorName}</div>
                </div>
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    DATE
                  </div>
                  <div className="mt-1 font-mono font-bold">
                    {confirmedBooking.slot.date}
                  </div>
                </div>
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    TIME WINDOW
                  </div>
                  <div className="mt-1 font-mono font-bold text-[#01FF01]">
                    {confirmedBooking.slot.startTime} — {confirmedBooking.slot.endTime}
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic WhatsApp Community Invite Card */}
            <div className="border border-[var(--border-hairline)] bg-[#01FF01] p-6 sm:p-10 text-[#0A0A0A]">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest">
                    <MessageCircle className="h-4 w-4" />
                    <span>OFFICIAL COMMUNITY INVITE</span>
                  </div>
                  <h3 className="font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold uppercase">
                    Join the PSM Federal Stream Alumni WhatsApp Group
                  </h3>
                  <p className="text-sm font-medium opacity-85">
                    Get instant entry test alerts, university merit updates, and
                    direct peer support from PSM Federal Stream alumni.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={confirmedBooking.whatsappGroupLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#0A0A0A] px-6 py-4 font-mono text-xs font-bold uppercase tracking-widest text-[#01FF01] transition-transform hover:-translate-y-0.5"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Join WhatsApp Group</span>
                  </a>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 border border-[#0A0A0A] px-6 py-4 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:bg-[#0A0A0A]/10"
                  >
                    Go to Dashboard →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
