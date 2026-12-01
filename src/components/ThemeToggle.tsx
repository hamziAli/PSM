"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="group relative flex h-9 items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:border-[#01FF01]"
    >
      {theme === "dark" ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#01FF01]" />
          <span className="hidden sm:inline">LIGHT</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[var(--text-primary)]" />
          <span className="hidden sm:inline">DARK</span>
        </>
      )}
    </button>
  );
}
