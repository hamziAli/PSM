"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Sparkles } from "lucide-react";

const HEADLINE_LINES = [
  "YOUR ROADMAP",
  "AFTER FEDERAL",
  "BOARD. 100% FREE.",
];

export function HeroSection({ isAuthenticated }: { isAuthenticated: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);
  const y = useTransform(scrollYProgress, [0, 1], [0, 48]);

  const bookHref = isAuthenticated ? "/book" : "/auth?next=/book";

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] bg-swiss-grid"
    >
      <motion.div
        style={{ scale, opacity, y }}
        className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
      >
        {/* Top Metadata Row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-6"
        >
          <div className="inline-flex items-center gap-2.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-widest">
            <span className="h-2 w-2 rounded-full bg-[#01FF01]" />
            <span>PSM FEDERAL STREAM ALUMNI INITIATIVE • BATCH OF 2024</span>
          </div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
            [GRADES 09 — 12 // MUSCAT, OMAN]
          </div>
        </motion.div>

        {/* Kinetic Masked Headline */}
        <div className="space-y-2">
          {HEADLINE_LINES.map((line, idx) => (
            <div key={line} className="overflow-hidden">
              <motion.h1
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: 0.75,
                  delay: 0.1 + idx * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-[family-name:var(--font-syne)] text-[clamp(2.6rem,7.8vw,6.8rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.03em]"
              >
                {idx === 2 ? (
                  <>
                    BOARD.{" "}
                    <span className="inline-block bg-[#01FF01] px-3 py-0.5 text-[#0A0A0A]">
                      100% FREE.
                    </span>
                  </>
                ) : (
                  line
                )}
              </motion.h1>
            </div>
          ))}
        </div>

        {/* Bottom Asymmetric Split */}
        <div className="mt-12 grid gap-8 border-t border-[var(--border-hairline)] pt-8 lg:grid-cols-12 lg:items-end">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="text-base leading-relaxed text-[var(--text-muted)] sm:text-lg lg:col-span-6"
          >
            Direct 1-on-1 academic and career mentorship for Grade 9, 10, 11
            &amp; 12 students of{" "}
            <span className="font-semibold text-[var(--text-primary)]">
              Pakistan School Muscat
            </span>
            —whether you are aiming for top universities in Pakistan or pursuing
            higher education abroad.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="flex flex-wrap items-center gap-4 lg:col-span-6 lg:justify-end"
          >
            <Link
              href={bookHref}
              className="group inline-flex items-center gap-3 bg-[#01FF01] px-6 py-4 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Sparkles className="h-4 w-4" />
              <span>Book Your Free Consultation</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <a
              href="#mentors"
              className="inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-4 font-mono text-xs uppercase tracking-widest text-[var(--text-primary)] transition-colors hover:border-[#01FF01]"
            >
              <span>Meet the Mentors</span>
              <ArrowDownRight className="h-4 w-4 text-[#01FF01]" />
            </a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
