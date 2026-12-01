"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  Video,
} from "lucide-react";

interface BookingItem {
  id: string;
  trackingCode: string;
  mentorName: string;
  studentClass: string;
  stream: string;
  percentageObtained: number;
  whatsappNumber: string;
  targetRegion: string;
  notes: string;
  status: string;
  meetingLink: string | null;
  slot: {
    date: string;
    startTime: string;
    endTime: string;
  };
}

function getProgressIndex(b: BookingItem): number {
  if (b.status === "Completed") return 3;
  if (b.meetingLink && (b.status === "Confirmed" || b.status === "Rescheduled")) return 2;
  if (b.status === "Confirmed" || b.status === "Rescheduled") return 1;
  return 0;
}

const TRACKER_STEPS = [
  "Request Submitted",
  "Confirmed by Mentor",
  "Meeting Link Ready",
  "Completed",
];

export function StudentDashboardClient({
  studentName,
  bookings,
  whatsappGroupLink,
}: {
  studentName: string;
  bookings: BookingItem[];
  whatsappGroupLink: string;
}) {
  return (
    <div className="mx-auto max-w-[1300px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14 space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01]">
            [STUDENT PORTAL // {studentName.toUpperCase()}]
          </div>
          <h1 className="mt-1 font-[family-name:var(--font-syne)] text-3xl sm:text-4xl font-extrabold uppercase">
            Consultation Tracker
          </h1>
        </div>
        <Link
          href="/book"
          className="inline-flex w-fit items-center gap-2 bg-[#01FF01] px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] transition-transform hover:-translate-y-0.5"
        >
          <span>Book New Session</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Persistent WhatsApp Community Banner */}
      <div className="border border-[#01FF01] bg-[#01FF01]/10 p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#01FF01]">
            <MessageCircle className="h-4 w-4" />
            <span>PSM FEDERAL STREAM ALUMNI WHATSAPP COMMUNITY</span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Join the live student &amp; alumni WhatsApp group for entry test
            alerts, IBCC tips, and peer Q&amp;A.
          </p>
        </div>
        <a
          href={whatsappGroupLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 bg-[#01FF01] px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:opacity-90"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Join WhatsApp Group</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-12 text-center space-y-4">
          <div className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
            [NO_BOOKINGS_FOUND]
          </div>
          <h2 className="font-[family-name:var(--font-syne)] text-2xl font-bold uppercase">
            You haven&apos;t booked a consultation yet.
          </h2>
          <p className="mx-auto max-w-md text-sm text-[var(--text-muted)]">
            Schedule a 100% free 1-on-1 session with Hamza Ali or Aleena Mohsin
            to map out your post-Federal Board journey.
          </p>
          <Link
            href="/book"
            className="inline-flex items-center gap-2 bg-[#01FF01] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A]"
          >
            Book Free Session <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {bookings.map((b) => {
            const activeStep = getProgressIndex(b);
            const isCancelled = b.status === "Cancelled";
            const isRescheduled = b.status === "Rescheduled";

            return (
              <div
                key={b.id}
                className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6"
              >
                {/* Top Status Row */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 font-mono text-xs font-bold">
                      {b.trackingCode}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      Mentor:{" "}
                      <strong className="text-[var(--text-primary)]">
                        {b.mentorName}
                      </strong>
                    </span>
                  </div>

                  <span
                    className={`px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider ${
                      isCancelled
                        ? "border border-red-500/60 bg-red-500/10 text-red-400"
                        : isRescheduled
                        ? "border border-amber-400/60 bg-amber-400/10 text-amber-300"
                        : b.status === "Confirmed" || b.status === "Completed"
                        ? "bg-[#01FF01] text-[#0A0A0A]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
                    }`}
                  >
                    STATUS: {b.status}
                  </span>
                </div>

                {/* Step Progress Bar */}
                {!isCancelled && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {TRACKER_STEPS.map((label, idx) => {
                      const done = idx <= activeStep;
                      return (
                        <div
                          key={label}
                          className={`border p-3 transition-colors ${
                            done
                              ? "border-[#01FF01] bg-[#01FF01]/10"
                              : "border-[var(--border-hairline)] bg-[var(--bg-primary)] opacity-60"
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                            <span>0{idx + 1}</span>
                            {done && <CheckCircle2 className="h-3.5 w-3.5 text-[#01FF01]" />}
                          </div>
                          <div className="mt-1 font-mono text-xs font-semibold">
                            {label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Details + Meeting Link Grid */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
                    <div className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                        <Calendar className="h-3.5 w-3.5 text-[#01FF01]" />
                        DATE
                      </div>
                      <div className="mt-1 font-mono text-sm font-bold">
                        {b.slot.date}
                      </div>
                    </div>
                    <div className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                        <Clock className="h-3.5 w-3.5 text-[#01FF01]" />
                        TIME (AST)
                      </div>
                      <div className="mt-1 font-mono text-sm font-bold text-[#01FF01]">
                        {b.slot.startTime} — {b.slot.endTime}
                      </div>
                    </div>
                    <div className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 sm:col-span-2">
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                        SUBMITTED ACADEMIC PROFILE
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-3 font-mono text-xs">
                        <span>Class: {b.studentClass}</span>
                        <span>•</span>
                        <span>Stream: {b.stream}</span>
                        <span>•</span>
                        <span>Score: {b.percentageObtained}%</span>
                        <span>•</span>
                        <span>Region: {b.targetRegion}</span>
                      </div>
                      {b.notes && (
                        <p className="mt-2 text-xs text-[var(--text-muted)]">
                          Notes: {b.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Meeting Link Box */}
                  <div className="lg:col-span-5 flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#01FF01]">
                        <Video className="h-4 w-4" />
                        <span>CONSULTATION MEETING LINK</span>
                      </div>
                      {b.meetingLink ? (
                        <p className="mt-2 text-xs text-[var(--text-muted)]">
                          Your mentor has published the video call link. Join 5
                          minutes before your scheduled time.
                        </p>
                      ) : (
                        <p className="mt-2 text-xs text-[var(--text-muted)]">
                          Your mentor is reviewing your request. Once confirmed,
                          your Google Meet / Zoom link will appear here and be
                          emailed to you.
                        </p>
                      )}
                    </div>

                    {b.meetingLink ? (
                      <a
                        href={b.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#01FF01] py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:opacity-90"
                      >
                        <Video className="h-4 w-4" />
                        <span>Join Consultation Call</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <div className="mt-4 border border-dashed border-[var(--border-hairline)] py-3 text-center font-mono text-xs uppercase text-[var(--text-muted)]">
                        Awaiting Mentor Confirmation
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
