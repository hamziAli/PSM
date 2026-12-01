import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const whatsappGroupLink = String(body.whatsappGroupLink ?? "").trim();

    if (!whatsappGroupLink || !whatsappGroupLink.startsWith("http")) {
      return NextResponse.json(
        { error: "Please enter a valid URL starting with http:// or https://" },
        { status: 400 }
      );
    }

    const updated = await prisma.platformSettings.upsert({
      where: { id: 1 },
      update: {
        whatsappGroupLink,
        updatedBy: session.fullName,
      },
      create: {
        id: 1,
        whatsappGroupLink,
        updatedBy: session.fullName,
      },
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json(
      { error: "Failed to update platform settings." },
      { status: 500 }
    );
  }
}
