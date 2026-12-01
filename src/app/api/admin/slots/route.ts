import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const slots = await prisma.availabilitySlot.findMany({
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
    include: {
      bookings: {
        where: { status: { not: "Cancelled" } },
        include: { student: { select: { fullName: true, email: true } } },
      },
    },
  });

  return NextResponse.json({ slots });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const mentorName = String(body.mentorName ?? "Hamza Ali");
    const startTime = String(body.startTime ?? "").trim();
    const endTime = String(body.endTime ?? "").trim();
    const mode = body.mode === "recurring" ? "recurring" : "single";

    if (!startTime || !endTime) {
      return NextResponse.json(
        { error: "Start time and end time are required." },
        { status: 400 }
      );
    }

    const datesToCreate: string[] = [];

    if (mode === "single") {
      const date = String(body.date ?? "").trim();
      if (!date) {
        return NextResponse.json({ error: "Date is required." }, { status: 400 });
      }
      datesToCreate.push(date);
    } else {
      // Recurring: daysOfWeek (array of 0..6), weeks (1..8)
      const daysOfWeek: number[] = Array.isArray(body.daysOfWeek)
        ? body.daysOfWeek.map(Number)
        : [];
      const weeks = Math.min(8, Math.max(1, Number(body.weeks || 4)));
      if (daysOfWeek.length === 0) {
        return NextResponse.json(
          { error: "Select at least one day of the week." },
          { status: 400 }
        );
      }

      const today = new Date();
      for (let i = 0; i < weeks * 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        if (daysOfWeek.includes(d.getDay())) {
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, "0");
          const day = String(d.getDate()).padStart(2, "0");
          datesToCreate.push(`${y}-${m}-${day}`);
        }
      }
    }

    let createdCount = 0;
    for (const dateStr of datesToCreate) {
      try {
        await prisma.availabilitySlot.upsert({
          where: {
            mentorName_date_startTime: {
              mentorName,
              date: dateStr,
              startTime,
            },
          },
          update: { isBlocked: false, endTime },
          create: {
            mentorName,
            date: dateStr,
            startTime,
            endTime,
            isBooked: false,
            isBlocked: false,
          },
        });
        createdCount++;
      } catch {
        // skip duplicate
      }
    }

    return NextResponse.json({ createdCount }, { status: 201 });
  } catch (err) {
    console.error("Create slot error:", err);
    return NextResponse.json({ error: "Failed to create slot(s)." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body.id ?? "");
    const isBlocked = Boolean(body.isBlocked);

    const slot = await prisma.availabilitySlot.update({
      where: { id },
      data: { isBlocked },
    });

    return NextResponse.json({ slot });
  } catch (err) {
    console.error("Toggle slot error:", err);
    return NextResponse.json({ error: "Failed to update slot." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Slot id required." }, { status: 400 });
  }

  const slot = await prisma.availabilitySlot.findUnique({ where: { id } });
  if (!slot) {
    return NextResponse.json({ error: "Slot not found." }, { status: 404 });
  }
  if (slot.isBooked) {
    return NextResponse.json(
      { error: "Cannot delete a booked slot. Cancel or reschedule the booking first." },
      { status: 400 }
    );
  }

  await prisma.availabilitySlot.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
