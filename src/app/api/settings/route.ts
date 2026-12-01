import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.platformSettings.findUnique({
      where: { id: 1 },
    });
    return NextResponse.json({
      whatsappGroupLink:
        settings?.whatsappGroupLink ??
        "https://chat.whatsapp.com/PSM-Federal-Alumni-2024",
    });
  } catch (err) {
    console.error("Error fetching settings:", err);
    return NextResponse.json(
      { whatsappGroupLink: "https://chat.whatsapp.com/PSM-Federal-Alumni-2024" },
      { status: 200 }
    );
  }
}
