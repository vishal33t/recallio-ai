import { Resend } from "resend";
import { APP_NAME } from "@/lib/brand";

const resend = new Resend(process.env.RESEND_API_KEY);

// Titles come from user input and AI extraction, so they must never be
// inserted into HTML unescaped.
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendReminderEmail({
  to,
  title,
  remindAt,
  memoryTitle,
}) {
  if (!to) {
    throw new Error("Recipient email is required.");
  }

  if (!process.env.RESEND_FROM_EMAIL) {
    throw new Error("RESEND_FROM_EMAIL is not configured.");
  }

  const formattedDate = new Date(remindAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const safeTitle = escapeHtml(title);
  const safeMemoryTitle = memoryTitle ? escapeHtml(memoryTitle) : "";

  const result = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL,
    to,
    subject: `🔔 ${APP_NAME} reminder: ${String(title ?? "").slice(0, 120)}`,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: 0 auto;
        padding: 24px;
        color: #111827;
      ">

        <h2>🔔 ${APP_NAME} reminder</h2>

        <p>Your reminder is due:</p>

        <div style="
          padding: 16px;
          border-radius: 10px;
          background: #f3f4f6;
          margin: 20px 0;
        ">

          <h3 style="margin-top: 0;">${safeTitle}</h3>

          ${
            safeMemoryTitle
              ? `<p><strong>Memory:</strong> ${safeMemoryTitle}</p>`
              : ""
          }

          <p>
            <strong>Reminder time:</strong>
            ${formattedDate} IST
          </p>

        </div>

        <p>Open ${APP_NAME} to view the related memory.</p>

        <p style="color: #6b7280; font-size: 13px;">
          This is an automated notification from ${APP_NAME}.
        </p>

      </div>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result;
}
