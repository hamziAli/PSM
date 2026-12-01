import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const mentor = searchParams.get("mentor");

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(today.getDate()).padStart(2, "0")}`;

    const slots = await prisma.availabilitySlot.findMany({
      where: {
        date: { gte: todayStr },
        isBlocked: false,
        ...(mentor && mentor !== "General / Undecided"
          ? { mentorName: mentor }
          : {}),
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json({ slots });
  } catch (err) {
    console.error("Error fetching slots:", err);
    return NextResponse.json({ error: "Failed to load availability slots." }, { status: 500 });
  }
}
