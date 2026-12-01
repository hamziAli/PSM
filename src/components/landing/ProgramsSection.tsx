"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Compass, Globe2, GraduationCap } from "lucide-react";

const GRADE_TIERS = [
  {
    grade: "09TH",
    level: "SSC PART I",
    title: "Foundation & Stream Selection",
    focus: "Pre-Medical vs. Pre-Engineering vs. ICS/Computer Science.",
    bullets: [
      "Subject combination aligned with future university eligibility",
      "FBISE conceptual study habits & paper presentation",
      "Early extracurricular & Olympiad profile building",
    ],
  },
  {
    grade: "10TH",
    level: "SSC PART II",
    title: "Board Strategy & HSSC Transition",
    focus: "Maximizing SSC aggregate & locking HSSC stream.",
    bullets: [
      "FBISE board exam past-paper & SLO mastery",
      "Evaluating Omani/Pakistani university prerequisites early",
      "Transitioning smoothly from 10th to 11th FSc/ICS",
    ],
  },
  {
    grade: "11TH",
    level: "HSSC PART I",
    title: "Entry Test & Profile Acceleration",
    focus: "Building momentum before Grade 12 pressure hits.",
    bullets: [
      "Early prep timelines for NET, MDCAT, SAT & GIKI test",
      "Shortlisting Pakistani vs. international universities",
      "Managing HSSC Part-I weightage (crucial for merit)",
    ],
  },
  {
    grade: "12TH",
    level: "HSSC PART II",
    title: "Admissions, Equivalency & Execution",
    focus: "University applications, scholarships & IBCC/attestations.",
    bullets: [
      "Step-by-step IBCC equivalency & FBISE document attestation",
      "Application deadlines for GIKI, NUST, FAST, LUMS & Abroad",
      "International transfer, visa & language roadmap",
    ],
  },
];

export function ProgramsSection() {
  const [activeGrade, setActiveGrade] = useState(0);

  return (
    <section
      id="programs"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]"
    >
      <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        {/* Section Header */}
        <div className="mb-14 grid gap-6 border-b border-[var(--border-hairline)] pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-3">
            <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01]">
              [01 // PROGRAMS & CONSULTATION TRACKS]
            </div>
            <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
              WHAT WE OFFER.
            </h2>
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="inline-flex items-center gap-3 border border-[#01FF01] bg-[#01FF01]/10 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider">
              <span className="h-2 w-2 rounded-full bg-[#01FF01]" />
              <span>100% FREE OF CHARGE — ALUMNI GIVE-BACK</span>
            </div>
          </div>
        </div>

        {/* Asymmetric Swiss Grid: Grade-Specific & Destination Tracks */}
        <div className="grid gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)] md:grid-cols-2 lg:grid-cols-12">
          {/* Card 1: Grades 9 & 10 */}
          <motion.div
            whileHover={{ y: -2 }}
            className="group bg-[var(--bg-surface)] p-8 lg:col-span-6 transition-colors hover:bg-[var(--bg-primary)]"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                TRACK_A // SSC
              </span>
              <BookOpen className="h-5 w-5 text-[#01FF01]" />
            </div>
            <h3 className="font-[family-name:var(--font-syne)] text-2xl font-bold uppercase tracking-tight mb-3">
              Grades 9 &amp; 10 (SSC)
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Stream selection (Pre-Medical vs. Pre-Engineering vs.
              ICS/Computer Science), Federal Board exam strategy, and building
              early extracurricular profiles before HSSC begins.
            </p>
          </motion.div>

          {/* Card 2: Grades 11 & 12 */}
          <motion.div
            whileHover={{ y: -2 }}
            className="group bg-[var(--bg-surface)] p-8 lg:col-span-6 transition-colors hover:bg-[var(--bg-primary)]"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                TRACK_B // HSSC
              </span>
              <GraduationCap className="h-5 w-5 text-[#01FF01]" />
            </div>
            <h3 className="font-[family-name:var(--font-syne)] text-2xl font-bold uppercase tracking-tight mb-3">
              Grades 11 &amp; 12 (HSSC)
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              University shortlisting, entry test roadmaps (NET, MDCAT, SAT,
              international equivalents), equivalency/IBCC guidance, and
              application timelines.
            </p>
          </motion.div>

          {/* Card 3: Study in Pakistan */}
          <motion.div
            whileHover={{ y: -2 }}
            className="group bg-[var(--bg-surface)] p-8 lg:col-span-6 transition-colors hover:bg-[var(--bg-primary)]"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                DESTINATION // PK
              </span>
              <Compass className="h-5 w-5 text-[#01FF01]" />
            </div>
            <h3 className="font-[family-name:var(--font-syne)] text-2xl font-bold uppercase tracking-tight mb-3">
              Study in Pakistan
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Navigating top engineering, computing, and medical universities in
              Pakistan—from GIKI, NUST, FAST, and LUMS to leading medical
              colleges, merit formulas, and hostel life.
            </p>
          </motion.div>

          {/* Card 4: Study Abroad */}
          <motion.div
            whileHover={{ y: -2 }}
            className="group bg-[var(--bg-surface)] p-8 lg:col-span-6 transition-colors hover:bg-[var(--bg-primary)]"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                DESTINATION // GLOBAL
              </span>
              <Globe2 className="h-5 w-5 text-[#01FF01]" />
            </div>
            <h3 className="font-[family-name:var(--font-syne)] text-2xl font-bold uppercase tracking-tight mb-3">
              Study Abroad
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              International admissions, credit transfers, global medical/tech
              pathways (Georgia, Uzbekistan, Europe, and beyond), and language
              preparation for international mobility.
            </p>
          </motion.div>
        </div>

        {/* Interactive 4-Grade Tier Showcase */}
        <div className="mt-16 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="grid grid-cols-2 border-b border-[var(--border-hairline)] sm:grid-cols-4">
            {GRADE_TIERS.map((tier, idx) => (
              <button
                key={tier.grade}
                type="button"
                onClick={() => setActiveGrade(idx)}
                className={`flex flex-col items-start border-r border-b sm:border-b-0 last:border-r-0 border-[var(--border-hairline)] p-5 text-left transition-colors ${
                  activeGrade === idx
                    ? "bg-[#01FF01] text-[#0A0A0A]"
                    : "hover:bg-[var(--bg-primary)]"
                }`}
              >
                <span className="font-mono text-[10px] uppercase tracking-widest opacity-75">
                  {tier.level}
                </span>
                <span className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold">
                  {tier.grade}
                </span>
              </button>
            ))}
          </div>

          <div className="grid gap-8 p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-2">
              <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01]">
                [{GRADE_TIERS[activeGrade].grade} GRADE ROADMAP]
              </div>
              <h3 className="font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-bold uppercase">
                {GRADE_TIERS[activeGrade].title}
              </h3>
              <p className="text-sm text-[var(--text-muted)]">
                {GRADE_TIERS[activeGrade].focus}
              </p>
            </div>
            <div className="lg:col-span-7 grid gap-3">
              {GRADE_TIERS[activeGrade].bullets.map((b, i) => (
                <div
                  key={b}
                  className="flex items-start gap-4 border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4"
                >
                  <span className="font-mono text-xs font-bold text-[#01FF01]">
                    0{i + 1}
                  </span>
                  <span className="text-sm">{b}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
