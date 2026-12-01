import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/rate-limit";

function generateTrackingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PSM-2026-${code}`;
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = await prisma.booking.findMany({
    where: { studentId: session.userId },
    include: { slot: true },
    orderBy: { createdAt: "desc" },
  });

  const settings = await prisma.platformSettings.findUnique({ where: { id: 1 } });

  return NextResponse.json({
    bookings,
    whatsappGroupLink:
      settings?.whatsappGroupLink ??
      "https://chat.whatsapp.com/PSM-Federal-Alumni-2024",
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`book:${session.userId}:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSec);
  }

  try {
    const body = await req.json();
    const slotId = String(body.slotId ?? "").trim();
    const fullName = String(body.fullName ?? session.fullName).trim();
    const studentClass = String(body.studentClass ?? "").trim();
    const stream = String(body.stream ?? "").trim();
    const percentageObtained = Number(body.percentageObtained);
    const whatsappNumber = String(body.whatsappNumber ?? "").trim();
    const targetRegion = String(body.targetRegion ?? "").trim();
    const notes = String(body.notes ?? "").trim();

    if (
      !slotId ||
      !fullName ||
      !studentClass ||
      !stream ||
      Number.isNaN(percentageObtained) ||
      percentageObtained < 0 ||
      percentageObtained > 100 ||
      !whatsappNumber ||
      !targetRegion
    ) {
      return NextResponse.json(
        { error: "Please complete all required academic and slot fields." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      // Atomic lock: only succeeds if slot is not booked and not blocked
      const lock = await tx.availabilitySlot.updateMany({
        where: {
          id: slotId,
          isBooked: false,
          isBlocked: false,
        },
        data: {
          isBooked: true,
        },
      });

      if (lock.count === 0) {
        throw new Error("SLOT_UNAVAILABLE");
      }

      const slot = await tx.availabilitySlot.findUniqueOrThrow({
        where: { id: slotId },
      });

      // Keep user's display name updated if edited in Step 1
      if (fullName !== session.fullName) {
        await tx.user.update({
          where: { id: session.userId },
          data: { fullName },
        });
      }

      const booking = await tx.booking.create({
        data: {
          trackingCode: generateTrackingCode(),
          studentId: session.userId,
          slotId: slot.id,
          mentorName: slot.mentorName,
          studentClass,
          stream,
          percentageObtained,
          whatsappNumber,
          targetRegion,
          notes,
          status: "Pending",
        },
        include: { slot: true },
      });

      const settings = await tx.platformSettings.findUnique({ where: { id: 1 } });

      return {
        booking,
        whatsappGroupLink:
          settings?.whatsappGroupLink ??
          "https://chat.whatsapp.com/PSM-Federal-Alumni-2024",
      };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "SLOT_UNAVAILABLE") {
      return NextResponse.json(
        {
          error:
            "This slot was just booked by another student or blocked. Please pick another time.",
        },
        { status: 409 }
      );
    }
    console.error("Booking error:", err);
    return NextResponse.json(
      { error: "Failed to complete booking." },
      { status: 500 }
    );
  }
}
