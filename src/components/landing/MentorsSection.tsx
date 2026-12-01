"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, GraduationCap, MapPin, Plus } from "lucide-react";
import { MENTORS, type MentorProfile } from "@/config/mentors";

function MentorPortraitFrame({ mentor }: { mentor: MentorProfile }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group relative aspect-[3/4] w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-primary)]">
      {/* Corner Swiss Registration Crosshairs */}
      <Plus className="absolute top-2.5 left-2.5 z-20 h-4 w-4 text-[#01FF01]" />
      <Plus className="absolute top-2.5 right-2.5 z-20 h-4 w-4 text-[#01FF01]" />
      <Plus className="absolute bottom-2.5 left-2.5 z-20 h-4 w-4 text-[#01FF01]" />
      <Plus className="absolute bottom-2.5 right-2.5 z-20 h-4 w-4 text-[#01FF01]" />

      {/* Top Tag Overlay */}
      <div className="absolute top-4 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap border border-[var(--border-hairline)] bg-[var(--bg-primary)]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-widest backdrop-blur-sm">
        {mentor.gender === "male" ? "MALE MENTOR // 01" : "FEMALE MENTOR // 02"}
      </div>

      {!imgError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mentor.imagePath}
          alt={mentor.imageAlt}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover grayscale contrast-110 transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
        />
      ) : (
        /* Cinematic Editorial Fallback if portrait image is not yet placed in public/images/mentors/ */
        <div className="relative flex h-full w-full flex-col items-center justify-center bg-swiss-grid p-8 text-center">
          <div className="relative flex h-36 w-36 items-center justify-center border border-[#01FF01]/50 bg-[var(--bg-surface)]">
            <span className="font-[family-name:var(--font-syne)] text-5xl font-extrabold tracking-tighter text-[#01FF01]">
              {mentor.initials}
            </span>
          </div>
          <div className="mt-6 space-y-1">
            <div className="font-mono text-xs font-bold uppercase tracking-widest">
              {mentor.name}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              DROP PORTRAIT AT:
            </div>
            <code className="inline-block border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono text-[10px] text-[#01FF01]">
              public{mentor.imagePath}
            </code>
          </div>
        </div>
      )}

      {/* Bottom Cinematic Gradient & Location Bar */}
      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-[var(--border-hairline)] bg-[var(--bg-primary)]/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
          <span className="inline-flex items-center gap-1.5 text-[#01FF01]">
            <MapPin className="h-3.5 w-3.5" />
            {mentor.locationBadge}
          </span>
          <span className="text-[var(--text-muted)]">BATCH 2024</span>
        </div>
      </div>
    </div>
  );
}

export function MentorsSection({ isAuthenticated }: { isAuthenticated: boolean }) {
  const bookHref = isAuthenticated ? "/book" : "/auth?next=/book";

  return (
    <section
      id="mentors"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        {/* Header */}
        <div className="mb-16 border-b border-[var(--border-hairline)] pb-10">
          <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01] mb-3">
            [02 // MEET YOUR ALUMNI MENTORS]
          </div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
              THE TEAM BEHIND
              <br />
              PSM CONSULT.
            </h2>
            <p className="max-w-md text-sm text-[var(--text-muted)]">
              Two Pakistan School Muscat Federal Stream Batch of 2024 alumni
              bridging the gap between FBISE classrooms and top universities in
              Pakistan and abroad.
            </p>
          </div>
        </div>

        {/* Cinematic Mentor Showcases */}
        <div className="space-y-16">
          {MENTORS.map((mentor, idx) => (
            <motion.article
              key={mentor.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-8 border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 transition-colors hover:border-[#01FF01]/70"
            >
              {/* Portrait Column (alternates order on desktop for editorial rhythm) */}
              <div
                className={`lg:col-span-5 ${
                  idx % 2 === 1 ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <MentorPortraitFrame mentor={mentor} />
              </div>

              {/* Editorial Bio Column */}
              <div
                className={`flex flex-col justify-between space-y-8 lg:col-span-7 ${
                  idx % 2 === 1 ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#01FF01]">
                      {mentor.indexLabel}
                    </span>
                    <span className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] uppercase tracking-wider">
                      {mentor.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-[family-name:var(--font-syne)] text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
                      {mentor.name}
                    </h3>
                    <div className="mt-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      <GraduationCap className="h-4 w-4 text-[#01FF01]" />
                      <span>{mentor.institution}</span>
                    </div>
                  </div>

                  <p className="border-l-2 border-[#01FF01] pl-5 text-base leading-relaxed text-[var(--text-muted)]">
                    &ldquo;{mentor.bio}&rdquo;
                  </p>
                </div>

                {/* Expertise & CTA */}
                <div className="space-y-6 border-t border-[var(--border-hairline)] pt-6">
                  <div>
                    <div className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                      KEY GUIDANCE AREAS
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {mentor.highlights.map((h) => (
                        <div
                          key={h}
                          className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs"
                        >
                          <span className="mr-2 text-[#01FF01]">+</span>
                          {h}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                      {mentor.track}
                    </span>
                    <Link
                      href={bookHref}
                      className="inline-flex items-center gap-2 bg-[#01FF01] px-5 py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] transition-transform hover:-translate-y-0.5"
                    >
                      <span>Book with {mentor.dbName.split(" ")[0]}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
