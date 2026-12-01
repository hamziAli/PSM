import { Resend } from "resend";
import nodemailer from "nodemailer";

export type EmailTriggerType = "CONFIRMED" | "RESCHEDULED" | "MEETING_LINK";

interface BookingEmailPayload {
  to: string;
  studentName: string;
  trackingCode: string;
  mentorName: string;
  date: string;
  startTime: string;
  endTime: string;
  previousDate?: string;
  previousTime?: string;
  meetingLink?: string | null;
  type: EmailTriggerType;
}

function buildHtmlTemplate(p: BookingEmailPayload): { subject: string; html: string } {
  let subject = "";
  let badge = "";
  let heading = "";
  let bodyIntro = "";

  if (p.type === "CONFIRMED") {
    subject = `[PSM Alumni Consult] Session Confirmed — ${p.date} (${p.trackingCode})`;
    badge = "STATUS // CONFIRMED";
    heading = "Your 1-on-1 Consultation is Confirmed.";
    bodyIntro = `Hi ${p.studentName}, your Federal Board career mentorship session with <strong>${p.mentorName}</strong> has been confirmed.`;
  } else if (p.type === "RESCHEDULED") {
    subject = `[PSM Alumni Consult] Session Rescheduled — New Time: ${p.date} (${p.trackingCode})`;
    badge = "SCHEDULE // RESCHEDULED";
    heading = "Your Consultation Time Has Been Updated.";
    bodyIntro = `Hi ${p.studentName}, your mentor <strong>${p.mentorName}</strong> has rescheduled your consultation to a new slot.`;
  } else {
    subject = `[PSM Alumni Consult] Meeting Link Ready — ${p.date} (${p.trackingCode})`;
    badge = "VIDEO CALL // LINK READY";
    heading = "Your Consultation Meeting Link is Ready.";
    bodyIntro = `Hi ${p.studentName}, <strong>${p.mentorName}</strong> has added/updated the video call link for your upcoming consultation.`;
  }

  const rescheduleBlock =
    p.type === "RESCHEDULED" && p.previousDate && p.previousTime
      ? `
      <div style="margin: 20px 0; border: 1px solid #333333; background: #141414; padding: 16px;">
        <div style="font-family: monospace; font-size: 11px; color: #A1A1AA; text-transform: uppercase; letter-spacing: 1px;">Previous Schedule</div>
        <div style="font-family: monospace; font-size: 14px; color: #71717A; text-decoration: line-through; margin-top: 4px;">
          ${p.previousDate} • ${p.previousTime}
        </div>
        <div style="font-family: monospace; font-size: 11px; color: #01FF01; text-transform: uppercase; letter-spacing: 1px; margin-top: 12px;">New Confirmed Schedule</div>
        <div style="font-family: monospace; font-size: 15px; font-weight: bold; color: #FFFFFF; margin-top: 4px;">
          ${p.date} • ${p.startTime} — ${p.endTime}
        </div>
      </div>`
      : "";

  const meetingButton = p.meetingLink
    ? `
      <div style="margin: 24px 0;">
        <a href="${p.meetingLink}" target="_blank" style="display: inline-block; background-color: #01FF01; color: #0A0A0A; font-family: monospace; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; text-decoration: none; padding: 14px 24px;">
          JOIN CONSULTATION CALL →
        </a>
        <div style="margin-top: 8px; font-family: monospace; font-size: 11px; color: #A1A1AA;">
          Link: ${p.meetingLink}
        </div>
      </div>`
    : "";

  const html = `
  <!DOCTYPE html>
  <html>
    <body style="margin: 0; padding: 24px; background-color: #050505; color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
      <div style="max-width: 600px; margin: 0 auto; border: 1px solid #222222; background-color: #0F0F0F; padding: 32px;">
        <div style="border-bottom: 1px solid #222222; padding-bottom: 16px; margin-bottom: 24px;">
          <span style="display: inline-block; background-color: #01FF01; color: #0A0A0A; font-family: monospace; font-size: 11px; font-weight: bold; padding: 4px 10px; letter-spacing: 1px;">
            ${badge}
          </span>
          <div style="font-family: monospace; font-size: 12px; color: #A1A1AA; margin-top: 10px;">
            PSM ALUMNI // CONSULT • TRACKING ID: ${p.trackingCode}
          </div>
        </div>

        <h1 style="font-size: 24px; font-weight: 800; margin: 0 0 12px 0; color: #FFFFFF;">
          ${heading}
        </h1>
        <p style="font-size: 14px; line-height: 1.6; color: #D4D4D8; margin: 0 0 20px 0;">
          ${bodyIntro}
        </p>

        ${rescheduleBlock}

        <div style="border: 1px solid #222222; background-color: #050505; padding: 16px; margin-bottom: 20px;">
          <div style="font-family: monospace; font-size: 11px; color: #A1A1AA; text-transform: uppercase;">Mentor</div>
          <div style="font-size: 15px; font-weight: bold; color: #FFFFFF; margin-bottom: 10px;">${p.mentorName}</div>
          <div style="font-family: monospace; font-size: 11px; color: #A1A1AA; text-transform: uppercase;">Date & Time (AST)</div>
          <div style="font-family: monospace; font-size: 14px; font-weight: bold; color: #01FF01;">${p.date} • ${p.startTime} — ${p.endTime}</div>
        </div>

        ${meetingButton}

        <div style="border-top: 1px solid #222222; padding-top: 16px; margin-top: 24px; font-family: monospace; font-size: 11px; color: #71717A;">
          Pakistan School Muscat Federal Stream Batch of 2024 Alumni Initiative • 100% Free Mentorship
        </div>
      </div>
    </body>
  </html>`;

  return { subject, html };
}

export async function sendBookingNotificationEmail(
  payload: BookingEmailPayload
): Promise<{ sent: boolean; mode: "resend" | "smtp" | "dev-log" }> {
  const { subject, html } = buildHtmlTemplate(payload);
  const from = process.env.EMAIL_FROM || "PSM Alumni Consult <onboarding@resend.dev>";

  // 1. Resend API
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from,
        to: payload.to,
        subject,
        html,
      });
      return { sent: true, mode: "resend" };
    } catch (err) {
      console.error("Resend email error:", err);
    }
  }

  // 2. Nodemailer SMTP
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from,
        to: payload.to,
        subject,
        html,
      });
      return { sent: true, mode: "smtp" };
    } catch (err) {
      console.error("SMTP email error:", err);
    }
  }

  // 3. Clean Dev Console Log Fallback
  console.log(
    `\n[EMAIL_ENGINE // DEV_LOG]\nTo: ${payload.to}\nSubject: ${subject}\nTrigger: ${payload.type}\nTracking: ${payload.trackingCode}\n`
  );
  return { sent: true, mode: "dev-log" };
}
