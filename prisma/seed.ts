import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

async function main() {
  console.log("Seeding PSM Alumni Consultancy database...");

  // 1. Seed Admins (Hamza Ali & Aleena Mohsin) + Demo Student
  const hamzaHash = await bcrypt.hash("Hamza@PSM2024", 10);
  const aleenaHash = await bcrypt.hash("Aleena@PSM2024", 10);
  const studentHash = await bcrypt.hash("Student@PSM2026", 10);

  await prisma.user.upsert({
    where: { email: "hamza@psmalumni.org" },
    update: {},
    create: {
      fullName: "Hamza Ali",
      email: "hamza@psmalumni.org",
      passwordHash: hamzaHash,
      role: "admin",
    },
  });

  await prisma.user.upsert({
    where: { email: "aleena@psmalumni.org" },
    update: {},
    create: {
      fullName: "Aleena Mohsin",
      email: "aleena@psmalumni.org",
      passwordHash: aleenaHash,
      role: "admin",
    },
  });

  await prisma.user.upsert({
    where: { email: "student@psm.edu.om" },
    update: {},
    create: {
      fullName: "Ayaan Tariq",
      email: "student@psm.edu.om",
      passwordHash: studentHash,
      role: "student",
    },
  });

  // 2. Seed Platform Settings
  await prisma.platformSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      whatsappGroupLink: "https://chat.whatsapp.com/PSM-Federal-Alumni-2024",
      updatedBy: "System Seed",
    },
  });

  // 3. Seed Availability Slots for the next 21 days
  const today = new Date();
  const hamzaWindows = [
    { startTime: "04:00 PM AST", endTime: "04:30 PM AST" },
    { startTime: "05:00 PM AST", endTime: "05:30 PM AST" },
    { startTime: "06:30 PM AST", endTime: "07:00 PM AST" },
  ];
  const aleenaWindows = [
    { startTime: "04:30 PM AST", endTime: "05:00 PM AST" },
    { startTime: "06:00 PM AST", endTime: "06:30 PM AST" },
    { startTime: "07:30 PM AST", endTime: "08:00 PM AST" },
  ];

  for (let i = 1; i <= 21; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dayOfWeek = d.getDay(); // 0 Sun, 5 Fri, 6 Sat
    const dateStr = formatDate(d);

    // Rich weekend availability (Fri/Sat/Sun) + Tuesday/Thursday evenings
    if (dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0 || dayOfWeek === 2 || dayOfWeek === 4) {
      for (const w of hamzaWindows) {
        await prisma.availabilitySlot.upsert({
          where: {
            mentorName_date_startTime: {
              mentorName: "Hamza Ali",
              date: dateStr,
              startTime: w.startTime,
            },
          },
          update: {},
          create: {
            mentorName: "Hamza Ali",
            date: dateStr,
            startTime: w.startTime,
            endTime: w.endTime,
            isBooked: false,
            isBlocked: false,
          },
        });
      }

      for (const w of aleenaWindows) {
        await prisma.availabilitySlot.upsert({
          where: {
            mentorName_date_startTime: {
              mentorName: "Aleena Mohsin",
              date: dateStr,
              startTime: w.startTime,
            },
          },
          update: {},
          create: {
            mentorName: "Aleena Mohsin",
            date: dateStr,
            startTime: w.startTime,
            endTime: w.endTime,
            isBooked: false,
            isBlocked: false,
          },
        });
      }
    }
  }

  console.log("Database seeded successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
