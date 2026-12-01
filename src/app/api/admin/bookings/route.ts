import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [bookings, totalStudents, settings] = await Promise.all([
    prisma.booking.findMany({
      include: {
        student: {
          select: { id: true, fullName: true, email: true },
        },
        slot: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where: { role: "student" } }),
    prisma.platformSettings.findUnique({ where: { id: 1 } }),
  ]);

  const metrics = {
    totalStudents,
    upcoming: bookings.filter(
      (b) => b.status === "Confirmed" || b.status === "Rescheduled"
    ).length,
    pending: bookings.filter((b) => b.status === "Pending").length,
    completed: bookings.filter((b) => b.status === "Completed").length,
  };

  return NextResponse.json({
    bookings,
    metrics,
    whatsappGroupLink:
      settings?.whatsappGroupLink ??
      "https://chat.whatsapp.com/PSM-Federal-Alumni-2024",
  });
}
