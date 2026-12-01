import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { StudentDashboardClient } from "@/components/dashboard/StudentDashboardClient";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth?next=/dashboard");
  }
  if (session.role === "admin") {
    redirect("/admin");
  }

  const [bookings, settings] = await Promise.all([
    prisma.booking.findMany({
      where: { studentId: session.userId },
      include: { slot: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.platformSettings.findUnique({ where: { id: 1 } }),
  ]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar initialUser={session} />
      <StudentDashboardClient
        studentName={session.fullName}
        bookings={bookings}
        whatsappGroupLink={
          settings?.whatsappGroupLink ??
          "https://chat.whatsapp.com/PSM-Federal-Alumni-2024"
        }
      />
    </div>
  );
}
