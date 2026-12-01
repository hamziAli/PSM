import { getSession } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { MarqueeTicker } from "@/components/landing/MarqueeTicker";
import { ProgramsSection } from "@/components/landing/ProgramsSection";
import { MentorsSection } from "@/components/landing/MentorsSection";
import { HowItWorksFooter } from "@/components/landing/HowItWorksFooter";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar initialUser={session} />
      <main className="flex-1">
        <HeroSection isAuthenticated={isAuthenticated} />
        <MarqueeTicker />
        <ProgramsSection />
        <MentorsSection isAuthenticated={isAuthenticated} />
        <HowItWorksFooter isAuthenticated={isAuthenticated} />
      </main>
    </div>
  );
}
