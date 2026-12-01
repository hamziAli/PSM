"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, LogOut, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface UserSession {
  userId: string;
  email: string;
  fullName: string;
  role: "student" | "admin";
}

export function Navbar({ initialUser = null }: { initialUser?: UserSession | null }) {
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(initialUser);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!initialUser) {
      fetch("/api/auth/me")
        .then((r) => r.json())
        .then((d) => {
          if (d.user) setUser(d.user);
        })
        .catch(() => {});
    }
  }, [initialUser]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  };

  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";
  const bookHref = user ? "/book" : "/auth?next=/book";

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#01FF01] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#01FF01]" />
          </span>
          <span className="font-mono text-sm font-bold tracking-widest text-[var(--text-primary)] uppercase">
            PSM ALUMNI <span className="text-[var(--text-muted)]">//</span> CONSULT
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/#programs"
            className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            Programs
          </Link>
          <Link
            href="/#mentors"
            className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            Mentors
          </Link>
          <Link
            href="/#how-it-works"
            className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            How It Works
          </Link>
          {user && (
            <Link
              href={dashboardHref}
              className="font-mono text-xs font-semibold uppercase tracking-widest text-[#01FF01] transition-opacity hover:opacity-80"
            >
              {user.role === "admin" ? "Admin CRM" : "Dashboard"}
            </Link>
          )}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-9 items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:border-red-500/70"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          ) : (
            <Link
              href="/auth"
              className="flex h-9 items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:border-[#01FF01]"
            >
              Login
            </Link>
          )}
          <Link
            href={bookHref}
            className="flex h-9 items-center gap-1.5 bg-[#01FF01] px-4 font-mono text-xs font-bold uppercase tracking-wider text-[#0A0A0A] transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Book Free Session</span>
            <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-6 md:hidden">
          <div className="flex flex-col gap-4">
            <Link
              href="/#programs"
              onClick={() => setMobileOpen(false)}
              className="font-mono text-sm uppercase tracking-widest text-[var(--text-muted)]"
            >
              Programs
            </Link>
            <Link
              href="/#mentors"
              onClick={() => setMobileOpen(false)}
              className="font-mono text-sm uppercase tracking-widest text-[var(--text-muted)]"
            >
              Mentors
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="font-mono text-sm uppercase tracking-widest text-[var(--text-muted)]"
            >
              How It Works
            </Link>
            {user && (
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="font-mono text-sm font-bold uppercase tracking-widest text-[#01FF01]"
              >
                {user.role === "admin" ? "Admin CRM" : "Student Dashboard"}
              </Link>
            )}
            <div className="mt-2 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-4">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="flex h-10 items-center justify-center gap-2 border border-[var(--border-hairline)] font-mono text-xs uppercase tracking-wider"
                >
                  <LogOut className="h-3.5 w-3.5" /> Logout ({user.fullName})
                </button>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center justify-center border border-[var(--border-hairline)] font-mono text-xs uppercase tracking-wider"
                >
                  Login / Register
                </Link>
              )}
              <Link
                href={bookHref}
                onClick={() => setMobileOpen(false)}
                className="flex h-10 items-center justify-center gap-1.5 bg-[#01FF01] font-mono text-xs font-bold uppercase tracking-wider text-[#0A0A0A]"
              >
                Book Free Session <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
