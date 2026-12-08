import nodemailer, { type SendMailOptions } from "nodemailer";

type Transporter = ReturnType<typeof nodemailer.createTransport>;

let transporter: Transporter | null = null;
let transporterKey = "";

/**
 * Reads an env var and strips surrounding whitespace and quotes.
 * Hosting panels (e.g. Hostinger) store values literally, so a value pasted
 * as "secret" would otherwise include the quote characters.
 */
function readEnv(name: string): string | undefined {
  const raw = process.env[name];
  if (raw === undefined) return undefined;
  const cleaned = raw.trim().replace(/^(['"])(.*)\1$/, "$2").trim();
  return cleaned === "" ? undefined : cleaned;
}

export interface MailConfig {
  mode: "smtp" | "gmail";
  host: string;
  port: number;
  user: string;
  pass: string;
  to: string;
}

export class MailConfigError extends Error {
  code = "ECONFIG";
}

export function getMailConfig(): MailConfig {
  const host = readEnv("SMTP_HOST");
  const user = readEnv("SMTP_USER") ?? readEnv("GMAIL_USER");
  const pass = readEnv("SMTP_PASSWORD") ?? readEnv("GMAIL_APP_PASSWORD");
  const portRaw = readEnv("SMTP_PORT") ?? "465";
  const port = Number.parseInt(portRaw, 10);

  if (!user || !pass) {
    throw new MailConfigError("SMTP_USER / SMTP_PASSWORD environment variables are not set");
  }
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new MailConfigError(`SMTP_PORT is invalid: "${portRaw}"`);
  }

  return {
    mode: host ? "smtp" : "gmail",
    host: host ?? "smtp.gmail.com",
    port: host ? port : 465,
    user,
    pass,
    to: readEnv("INQUIRY_TO_EMAIL") ?? user,
  };
}

function getTransporter(): { transport: Transporter; config: MailConfig } {
  const config = getMailConfig();
  // Rebuild if the config changed (e.g. env updated without a cold start).
  const key = `${config.mode}|${config.host}|${config.port}|${config.user}|${config.pass.length}`;

  if (!transporter || transporterKey !== key) {
    transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465, // implicit TLS on 465; STARTTLS on 587
      requireTLS: config.port === 587,
      auth: { user: config.user, pass: config.pass },
      tls: { servername: config.host, minVersion: "TLSv1.2" },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    transporterKey = key;
  }

  return { transport: transporter, config };
}

/** Drop the cached transporter so the next request reconnects from scratch. */
function resetTransporter() {
  transporter?.close();
  transporter = null;
  transporterKey = "";
}

/** Human-readable diagnosis for an SMTP error code. Never includes secrets. */
export function describeMailError(err: unknown): { code: string; hint: string; message: string } {
  const e = err as { code?: string; responseCode?: number; command?: string; message?: string };
  const code = e?.code ?? (e?.responseCode ? `SMTP_${e.responseCode}` : "UNKNOWN");
  const hints: Record<string, string> = {
    ECONFIG: "SMTP environment variables are missing or invalid.",
    EDNS: "SMTP_HOST could not be resolved. Check the host name (should be mail.nomadicsrilanka.com).",
    ENOTFOUND: "SMTP_HOST could not be resolved. Check the host name (should be mail.nomadicsrilanka.com).",
    EAUTH: "Login rejected. Check SMTP_USER (full email address) and SMTP_PASSWORD.",
    ETIMEDOUT: "Connection timed out. The port may be blocked by the host, or the mail server is down.",
    ECONNECTION: "Could not connect to the mail server. Check SMTP_HOST and SMTP_PORT.",
    ECONNREFUSED: "Connection refused. Check SMTP_PORT (465 for SSL, 587 for STARTTLS).",
    ESOCKET: "Network/TLS error talking to the mail server. Check SMTP_PORT and the SSL certificate.",
    EENVELOPE: "The mail server rejected the sender or recipient address.",
    EMESSAGE: "The mail server rejected the message.",
  };
  return {
    code,
    hint: hints[code] ?? "Unexpected mail error. See server logs for details.",
    message: (e?.message ?? String(err)).slice(0, 300),
  };
}

/** Verifies the SMTP connection and login without sending anything. */
export async function verifyMailConnection() {
  const { transport, config } = getTransporter();
  try {
    await transport.verify();
  } catch (err) {
    resetTransporter();
    throw err;
  }
  return config;
}

export interface InquiryEmailData {
  source: "resort" | "tour" | "plan-trip";
  packageName: string;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  mobileNo: string;
  adults: string;
  children: string;
  infants: string;
  travelDate: string;
  noOfNights: string;
  villaType?: string;
  location?: string;
  destination?: string;
  description?: string;
}

const SOURCE_LABEL: Record<InquiryEmailData["source"], string> = {
  resort: "Maldives Resort Inquiry",
  tour: "Sri Lanka Tour Inquiry",
  "plan-trip": "Let's Connect Inquiry",
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function row(label: string, value?: string) {
  if (!value) return "";
  return `
    <tr>
      <td style="padding:10px 16px;color:#6b7280;font-size:13px;border-bottom:1px solid #eee;white-space:nowrap;">${escapeHtml(label)}</td>
      <td style="padding:10px 16px;color:#111827;font-size:14px;border-bottom:1px solid #eee;">${escapeHtml(value)}</td>
    </tr>`;
}

function formatGuests(data: InquiryEmailData) {
  const guestParts = [`${data.adults} Adult${data.adults === "1" ? "" : "s"}`];
  if (data.children && data.children !== "0") {
    guestParts.push(`${data.children} Child${data.children === "1" ? "" : "ren"}`);
  }
  if (data.infants && data.infants !== "0") {
    guestParts.push(`${data.infants} Infant${data.infants === "1" ? "" : "s"}`);
  }
  return guestParts.join(", ");
}

function buildHtml(data: InquiryEmailData) {
  const guests = formatGuests(data);

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f3f4f6;padding:32px 16px;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
      <div style="background:#07120E;padding:24px 28px;">
        <div style="color:#F4B942;font-size:11px;letter-spacing:0.2em;">NOMADIC VENTURES</div>
        <div style="color:#ffffff;font-size:20px;margin-top:6px;">${escapeHtml(SOURCE_LABEL[data.source])}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        ${row("Name", `${data.firstName} ${data.lastName}`)}
        ${row("Email", data.email)}
        ${row("Mobile", data.mobileNo)}
        ${row("Country", data.country)}
        ${row("Guests", guests)}
        ${row("Package / Resort / Tour", data.packageName)}
        ${row("Villa Type", data.villaType)}
        ${row("Location", data.location)}
        ${row("Destination", data.destination)}
        ${row("Travel Date", data.travelDate)}
        ${row("No. of Nights", data.noOfNights)}
      </table>
      ${
        data.description
          ? `<div style="padding:16px 28px;">
              <div style="color:#6b7280;font-size:12px;margin-bottom:6px;">NOTES FROM CLIENT</div>
              <div style="color:#111827;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(data.description)}</div>
            </div>`
          : ""
      }
      <div style="padding:16px 28px 24px;border-top:1px solid #eee;color:#9ca3af;font-size:12px;">
        Reply directly to this email to respond to ${escapeHtml(data.firstName)}.
      </div>
    </div>
  </div>`;
}

function buildText(data: InquiryEmailData) {
  return [
    SOURCE_LABEL[data.source],
    "",
    `Name: ${data.firstName} ${data.lastName}`,
    `Email: ${data.email}`,
    `Mobile: ${data.mobileNo}`,
    `Country: ${data.country}`,
    `Guests: ${data.adults} adults, ${data.children} children, ${data.infants} infants`,
    `Package: ${data.packageName}`,
    data.villaType ? `Villa Type: ${data.villaType}` : "",
    data.location ? `Location: ${data.location}` : "",
    data.destination ? `Destination: ${data.destination}` : "",
    `Travel Date: ${data.travelDate}`,
    `No. of Nights: ${data.noOfNights}`,
    data.description ? `\nNotes:\n${data.description}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

const CONFIRMATION_SUBJECT: Record<InquiryEmailData["source"], string> = {
  resort: "We've Received Your Maldives Resort Inquiry \u2014 Nomadic Ventures",
  tour: "We've Received Your Sri Lanka Tour Inquiry \u2014 Nomadic Ventures",
  "plan-trip": "We've Received Your Trip Inquiry \u2014 Nomadic Ventures",
};

function getWhatsAppContact() {
  const digits = (readEnv("NEXT_PUBLIC_WHATSAPP_NUMBER") ?? "94771766134").replace(/\D/g, "");
  const display = readEnv("NEXT_PUBLIC_WHATSAPP_DISPLAY") ?? "+94 77 17 66 134";
  return { display, url: `https://wa.me/${digits}` };
}

function buildConfirmationHtml(data: InquiryEmailData, replyEmail: string) {
  const guests = formatGuests(data);
  const whatsapp = getWhatsAppContact();
  const distinctDestination =
    data.destination && data.destination !== data.packageName ? data.destination : undefined;

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f3f4f6;padding:32px 16px;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
      <div style="background:#07120E;padding:28px 28px 24px;">
        <div style="color:#F4B942;font-size:11px;letter-spacing:0.22em;font-weight:700;">NOMADIC VENTURES</div>
        <div style="color:#ffffff;font-size:22px;margin-top:8px;font-weight:600;">Thank You for Your Inquiry</div>
        <div style="color:#d1d5db;font-size:13px;margin-top:4px;">${escapeHtml(SOURCE_LABEL[data.source])}</div>
      </div>
      <div style="padding:24px 28px 16px;color:#111827;font-size:14px;line-height:1.65;">
        <p style="margin:0 0 12px;">Dear ${escapeHtml(data.firstName)},</p>
        <p style="margin:0 0 12px;">
          Thank you for reaching out to <strong>Nomadic Ventures</strong>. We have received your inquiry and our travel
          specialists are reviewing your details. We will get back to you shortly with a tailored proposal.
        </p>
        <p style="margin:0;color:#4b5563;font-size:13px;">Here is a summary of your request for your records:</p>
      </div>
      <div style="padding:0 28px 16px;">
        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
          ${row("Package / Resort / Tour", data.packageName)}
          ${row("Villa Type", data.villaType)}
          ${row("Location", data.location)}
          ${row("Destination", distinctDestination)}
          ${row("Travel Date", data.travelDate)}
          ${row("No. of Nights", data.noOfNights)}
          ${row("Guests", guests)}
        </table>
      </div>
      ${
        data.description
          ? `<div style="padding:0 28px 20px;">
              <div style="color:#6b7280;font-size:11px;letter-spacing:0.08em;margin-bottom:6px;font-weight:600;">YOUR NOTES</div>
              <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px 14px;color:#111827;font-size:13px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(data.description)}</div>
            </div>`
          : ""
      }
      <div style="padding:20px 28px;background:#f9fafb;border-top:1px solid #e5e7eb;">
        <div style="color:#111827;font-size:13px;font-weight:600;margin-bottom:6px;">Need an immediate response?</div>
        <div style="color:#4b5563;font-size:13px;line-height:1.6;margin-bottom:14px;">
          Simply reply to this email (<a href="mailto:${escapeHtml(replyEmail)}" style="color:#07120E;text-decoration:underline;">${escapeHtml(replyEmail)}</a>)
          or message our concierge team directly on WhatsApp.
        </div>
        <a href="${escapeHtml(whatsapp.url)}" style="display:inline-block;background:#07120E;color:#F4B942;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;">
          Chat on WhatsApp (${escapeHtml(whatsapp.display)})
        </a>
      </div>
      <div style="padding:16px 28px 22px;border-top:1px solid #eee;color:#9ca3af;font-size:11px;line-height:1.5;">
        Nomadic Ventures &middot; Bespoke Sri Lanka &amp; Maldives Journeys &middot;
        <a href="https://nomadicsrilanka.com" style="color:#6b7280;text-decoration:none;">nomadicsrilanka.com</a><br />
        This is an automatic confirmation of your website inquiry.
      </div>
    </div>
  </div>`;
}

function buildConfirmationText(data: InquiryEmailData, replyEmail: string) {
  const whatsapp = getWhatsAppContact();
  const distinctDestination =
    data.destination && data.destination !== data.packageName ? data.destination : undefined;

  return [
    `Dear ${data.firstName},`,
    "",
    "Thank you for reaching out to Nomadic Ventures. We have received your inquiry and our travel specialists will get back to you shortly with a tailored proposal.",
    "",
    "Summary of your request:",
    `- Inquiry Type: ${SOURCE_LABEL[data.source]}`,
    `- Package / Resort / Tour: ${data.packageName}`,
    data.villaType ? `- Villa Type: ${data.villaType}` : null,
    data.location ? `- Location: ${data.location}` : null,
    distinctDestination ? `- Destination: ${distinctDestination}` : null,
    `- Travel Date: ${data.travelDate}`,
    `- No. of Nights: ${data.noOfNights}`,
    `- Guests: ${formatGuests(data)}`,
    data.description ? `\nYour Notes:\n${data.description}` : null,
    "",
    `Need an immediate response? Reply directly to ${replyEmail} or message us on WhatsApp: ${whatsapp.display} (${whatsapp.url})`,
    "",
    "Warm regards,",
    "Nomadic Ventures",
    "https://nomadicsrilanka.com",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

async function deliver(
  message: SendMailOptions | ((config: MailConfig) => SendMailOptions)
) {
  const { transport, config } = getTransporter();
  const resolved = typeof message === "function" ? message(config) : message;
  try {
    // "from" must be the authenticated mailbox, otherwise Exim (Lankahost) rejects it.
    await transport.sendMail({
      from: `"Nomadic Ventures Website" <${config.user}>`,
      to: config.to,
      ...resolved,
    });
  } catch (err) {
    resetTransporter();
    throw err;
  }
}

export async function sendInquiryEmail(data: InquiryEmailData) {
  await deliver({
    replyTo: data.email,
    subject: `${SOURCE_LABEL[data.source]} \u2014 ${data.firstName} ${data.lastName}`,
    html: buildHtml(data),
    text: buildText(data),
  });
}

export async function sendCustomerConfirmationEmail(data: InquiryEmailData) {
  await deliver((config) => ({
    from: `"Nomadic Ventures" <${config.user}>`,
    to: data.email,
    replyTo: config.to,
    subject: CONFIRMATION_SUBJECT[data.source],
    html: buildConfirmationHtml(data, config.to),
    text: buildConfirmationText(data, config.to),
    headers: { "Auto-Submitted": "auto-replied" },
  }));
}

export async function sendTestEmail(requestedBy: string) {
  await deliver({
    subject: "Nomadic Ventures \u2014 test email",
    text: `This is a test email sent from the admin dashboard by ${requestedBy} at ${new Date().toISOString()}.\n\nIf you received this, website inquiries are working.`,
  });
}
