"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarCheck2, ClipboardList, MessageSquareCode } from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: ClipboardList,
    title: "Academic & Contact Profile",
    desc: "Register in 30 seconds, fill in your current class (9th–12th), Federal Board stream, recent exam percentage, and target region.",
  },
  {
    num: "02",
    icon: CalendarCheck2,
    title: "Real-Time Slot Locking",
    desc: "Pick an available date & 30-minute AST window from Hamza Ali or Aleena Mohsin's live calendar. Once locked, nobody else can double-book it.",
  },
  {
    num: "03",
    icon: MessageSquareCode,
    title: "Meet Link & WhatsApp Group",
    desc: "Track your booking status on your Student Dashboard, receive automated email updates with your Google Meet/Zoom link, and join the PSM Alumni WhatsApp group.",
  },
];

export function HowItWorksFooter({ isAuthenticated }: { isAuthenticated: boolean }) {
  const bookHref = isAuthenticated ? "/book" : "/auth?next=/book";

  return (
    <>
      <section
        id="how-it-works"
        className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]"
      >
        <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mb-14 flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01] mb-3">
                [03 // EXECUTION PIPELINE]
              </div>
              <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
                HOW IT WORKS.
              </h2>
            </div>
            <Link
              href={bookHref}
              className="inline-flex w-fit items-center gap-2 bg-[#01FF01] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] transition-transform hover:-translate-y-0.5"
            >
              <span>Start Free Booking</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)] md:grid-cols-3">
            {STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.num}
                  className="flex flex-col justify-between bg-[var(--bg-surface)] p-8 transition-colors hover:bg-[var(--bg-primary)]"
                >
                  <div>
                    <div className="mb-8 flex items-center justify-between">
                      <span className="font-[family-name:var(--font-syne)] text-4xl font-extrabold text-[#01FF01]">
                        {s.num}
                      </span>
                      <Icon className="h-5 w-5 text-[var(--text-muted)]" />
                    </div>
                    <h3 className="font-[family-name:var(--font-syne)] text-xl font-bold uppercase mb-3">
                      {s.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                      {s.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-[var(--bg-surface)] py-12">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="space-y-1">
            <div className="font-mono text-sm font-bold uppercase tracking-widest">
              PSM ALUMNI // CONSULT
            </div>
            <p className="font-mono text-xs text-[var(--text-muted)]">
              A 100% Free Initiative by Pakistan School Muscat Federal Stream
              Batch of 2024 Alumni (Hamza Ali &amp; Aleena Mohsin).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <Link href="/auth" className="hover:text-[#01FF01]">
              Portal Login
            </Link>
            <Link href={bookHref} className="hover:text-[#01FF01]">
              Book Session
            </Link>
            <span className="text-[#01FF01]">[FBISE // MUSCAT]</span>
          </div>
        </div>
      </footer>
    </>
  );
}
