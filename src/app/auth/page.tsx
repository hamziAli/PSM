"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Lock, ShieldCheck, UserPlus } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

type AuthMode = "login" | "register" | "admin";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? { fullName, email, password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }

      if (data.user?.role === "admin") {
        router.push("/admin");
      } else if (nextPath && nextPath.startsWith("/")) {
        router.push(nextPath);
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const quickFill = (demoEmail: string, demoPass: string, targetMode: AuthMode) => {
    setMode(targetMode);
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Left Editorial Panel */}
      <div className="relative flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-10 lg:col-span-5 lg:p-12 bg-swiss-grid">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--text-muted)] hover:text-[#01FF01] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <ThemeToggle />
        </div>

        <div className="my-12 space-y-6">
          <div className="inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 font-mono text-[11px] uppercase tracking-widest">
            <span className="h-2 w-2 rounded-full bg-[#01FF01]" />
            [BATCH_2024 // FBISE ACCESS]
          </div>
          <h1 className="font-[family-name:var(--font-syne)] text-4xl sm:text-5xl font-extrabold uppercase tracking-tight leading-[0.95]">
            PSM ALUMNI
            <br />
            <span className="bg-[#01FF01] px-2 text-[#0A0A0A]">MENTORSHIP</span>
            <br />
            PORTAL.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
            Sign in or create a free student account to book your 1-on-1 career
            consultation with Hamza Ali (GIKI) or Aleena Mohsin (Bukhara State
            Medical University).
          </p>
        </div>

        <div className="border-t border-[var(--border-hairline)] pt-6 font-mono text-xs text-[var(--text-muted)] space-y-2">
          <div className="flex items-center justify-between">
            <span>COST</span>
            <span className="text-[#01FF01] font-bold">100% FREE</span>
          </div>
          <div className="flex items-center justify-between">
            <span>ELIGIBLE GRADES</span>
            <span>9TH • 10TH • 11TH • 12TH</span>
          </div>
          <div className="flex items-center justify-between">
            <span>INSTITUTION</span>
            <span>PAKISTAN SCHOOL MUSCAT</span>
          </div>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7 lg:p-16">
        <div className="mx-auto w-full max-w-md space-y-8">
          {/* Mode Tabs */}
          <div className="grid grid-cols-3 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                mode === "login"
                  ? "bg-[#01FF01] font-bold text-[#0A0A0A]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Student Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                mode === "register"
                  ? "bg-[#01FF01] font-bold text-[#0A0A0A]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("admin");
                setError("");
              }}
              className={`py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                mode === "admin"
                  ? "bg-[#01FF01] font-bold text-[#0A0A0A]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Admin
            </button>
          </div>

          {/* Header */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#01FF01]">
              {mode === "register" && <UserPlus className="h-3.5 w-3.5" />}
              {mode === "login" && <Lock className="h-3.5 w-3.5" />}
              {mode === "admin" && <ShieldCheck className="h-3.5 w-3.5" />}
              <span>
                {mode === "register"
                  ? "NEW STUDENT ACCOUNT"
                  : mode === "admin"
                  ? "ALUMNI MENTOR CRM ACCESS"
                  : "STUDENT PORTAL SIGN IN"}
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              {mode === "register"
                ? "Create your free student profile"
                : mode === "admin"
                ? "Mentor & Admin Sign In"
                : "Welcome back, PSM student"}
            </h2>
          </div>

          {error && (
            <div className="border border-red-500/60 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "register" && (
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Muhammad Bilal"
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm outline-none transition-colors focus:border-[#01FF01]"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  mode === "admin" ? "hamza@psmalumni.org" : "student@psm.edu.om"
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm outline-none transition-colors focus:border-[#01FF01]"
              />
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm outline-none transition-colors focus:border-[#01FF01]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-[#01FF01] py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              <span>
                {loading
                  ? "AUTHENTICATING..."
                  : mode === "register"
                  ? "CREATE ACCOUNT & CONTINUE"
                  : mode === "admin"
                  ? "ENTER ADMIN CRM"
                  : "SIGN IN TO PORTAL"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Credentials Box */}
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
              [SEEDED_ACCOUNTS // ONE-CLICK FILL]
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => quickFill("student@psm.edu.om", "Student@PSM2026", "login")}
                className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1.5 font-mono text-[11px] hover:border-[#01FF01]"
              >
                Student Demo
              </button>
              <button
                type="button"
                onClick={() => quickFill("hamza@psmalumni.org", "Hamza@PSM2024", "admin")}
                className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1.5 font-mono text-[11px] hover:border-[#01FF01]"
              >
                Admin: Hamza Ali
              </button>
              <button
                type="button"
                onClick={() => quickFill("aleena@psmalumni.org", "Aleena@PSM2024", "admin")}
                className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1.5 font-mono text-[11px] hover:border-[#01FF01]"
              >
                Admin: Aleena Mohsin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] font-mono text-xs uppercase tracking-widest">
          LOADING AUTH PORTAL...
        </div>
      }
    >
      <AuthFormInner />
    </Suspense>
  );
}
