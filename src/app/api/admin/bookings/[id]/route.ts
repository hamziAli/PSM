import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sendBookingNotificationEmail, type EmailTriggerType } from "@/lib/email";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  try {
    const body = await req.json();
    const nextStatus = body.status ? String(body.status) : undefined;
    const nextMeetingLink =
      body.meetingLink !== undefined ? String(body.meetingLink).trim() : undefined;
    const newSlotId = body.newSlotId ? String(body.newSlotId).trim() : undefined;

    const existing = await prisma.booking.findUnique({
      where: { id },
      include: {
        student: { select: { fullName: true, email: true } },
        slot: true,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const previousDate = existing.slot.date;
    const previousTime = `${existing.slot.startTime} — ${existing.slot.endTime}`;

    const updated = await prisma.$transaction(async (tx) => {
      let targetSlotId = existing.slotId;
      let targetMentor = existing.mentorName;

      // Reschedule: free old slot & lock new slot atomically
      if (newSlotId && newSlotId !== existing.slotId) {
        const lock = await tx.availabilitySlot.updateMany({
          where: { id: newSlotId, isBooked: false, isBlocked: false },
          data: { isBooked: true },
        });
        if (lock.count === 0) {
          throw new Error("NEW_SLOT_UNAVAILABLE");
        }
        await tx.availabilitySlot.update({
          where: { id: existing.slotId },
          data: { isBooked: false },
        });
        const newSlot = await tx.availabilitySlot.findUniqueOrThrow({
          where: { id: newSlotId },
        });
        targetSlotId = newSlot.id;
        targetMentor = newSlot.mentorName;
      }

      // If cancelling, free up the slot
      if (nextStatus === "Cancelled" && existing.status !== "Cancelled") {
        await tx.availabilitySlot.update({
          where: { id: targetSlotId },
          data: { isBooked: false },
        });
      }

      const resolvedStatus =
        newSlotId && newSlotId !== existing.slotId
          ? nextStatus || "Rescheduled"
          : nextStatus ?? existing.status;

      return tx.booking.update({
        where: { id },
        data: {
          slotId: targetSlotId,
          mentorName: targetMentor,
          status: resolvedStatus,
          ...(nextMeetingLink !== undefined
            ? { meetingLink: nextMeetingLink || null }
            : {}),
        },
        include: {
          student: { select: { fullName: true, email: true } },
          slot: true,
        },
      });
    });

    // Determine automated email triggers
    const triggers: EmailTriggerType[] = [];
    if (newSlotId && newSlotId !== existing.slotId) {
      triggers.push("RESCHEDULED");
    } else if (nextStatus === "Confirmed" && existing.status !== "Confirmed") {
      triggers.push("CONFIRMED");
    }

    if (
      nextMeetingLink &&
      nextMeetingLink !== (existing.meetingLink ?? "")
    ) {
      triggers.push("MEETING_LINK");
    }

    let emailResult: { sent: boolean; mode: string } | null = null;
    for (const trigger of triggers) {
      emailResult = await sendBookingNotificationEmail({
        to: updated.student.email,
        studentName: updated.student.fullName,
        trackingCode: updated.trackingCode,
        mentorName: updated.mentorName,
        date: updated.slot.date,
        startTime: updated.slot.startTime,
        endTime: updated.slot.endTime,
        previousDate,
        previousTime,
        meetingLink: updated.meetingLink,
        type: trigger,
      });
    }

    return NextResponse.json({
      booking: updated,
      emailSent: triggers.length > 0,
      emailMode: emailResult?.mode ?? null,
      studentEmail: updated.student.email,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "NEW_SLOT_UNAVAILABLE") {
      return NextResponse.json(
        { error: "Selected reschedule slot is already booked or blocked." },
        { status: 409 }
      );
    }
    console.error("Admin booking update error:", err);
    return NextResponse.json(
      { error: "Failed to update booking." },
      { status: 500 }
    );
  }
}
