import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { BookingFlowClient } from "@/components/booking/BookingFlowClient";

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth?next=/book");
  }
  if (session.role === "admin") {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar initialUser={session} />
      <BookingFlowClient user={session} />
    </div>
  );
}
