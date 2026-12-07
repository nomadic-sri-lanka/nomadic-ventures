#!/usr/bin/env node
/**
 * SMTP diagnostic for the inquiry forms.
 *
 * Usage (from the frontend folder):
 *   node scripts/test-smtp.mjs          -> verify connection + login only
 *   node scripts/test-smtp.mjs --send   -> also send a test email to INQUIRY_TO_EMAIL
 *
 * Reads SMTP_* / GMAIL_* / INQUIRY_TO_EMAIL from the environment, falling back to frontend/.env.
 * Never prints the password.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";

const here = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(here, "..", ".env");

function loadDotEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m || line.trim().startsWith("#")) continue;
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}

function readEnv(name) {
  const raw = process.env[name];
  if (raw === undefined) return undefined;
  const cleaned = raw.trim().replace(/^(['"])(.*)\1$/, "$2").trim();
  return cleaned === "" ? undefined : cleaned;
}

loadDotEnv(envPath);

const host = readEnv("SMTP_HOST") ?? "smtp.gmail.com";
const port = Number.parseInt(readEnv("SMTP_HOST") ? readEnv("SMTP_PORT") ?? "465" : "465", 10);
const user = readEnv("SMTP_USER") ?? readEnv("GMAIL_USER");
const pass = readEnv("SMTP_PASSWORD") ?? readEnv("GMAIL_APP_PASSWORD");
const to = readEnv("INQUIRY_TO_EMAIL") ?? user;
const shouldSend = process.argv.includes("--send");

console.log("SMTP diagnostic");
console.log(`  host: ${host}`);
console.log(`  port: ${port} (${port === 465 ? "SSL" : port === 587 ? "STARTTLS" : "custom"})`);
console.log(`  user: ${user ?? "(missing)"}`);
console.log(`  pass: ${pass ? `set (${pass.length} chars)` : "(missing)"}`);
console.log(`  to:   ${to ?? "(missing)"}`);

if (!user || !pass) {
  console.error("\n[FAIL] SMTP_USER / SMTP_PASSWORD are not set.");
  process.exit(1);
}
if (/YOUR_.*_HERE|your-secure-password/i.test(pass)) {
  console.error("\n[FAIL] SMTP_PASSWORD is still the placeholder. Put the real mailbox password in frontend/.env.");
  process.exit(1);
}

const transport = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  requireTLS: port === 587,
  auth: { user, pass },
  tls: { servername: host, minVersion: "TLSv1.2" },
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 15_000,
});

const HINTS = {
  EDNS: "Host name not found. Should be mail.nomadicsrilanka.com.",
  ENOTFOUND: "Host name not found. Should be mail.nomadicsrilanka.com.",
  EAUTH: "Login rejected. Check the full email address and the mailbox password.",
  ETIMEDOUT: "Timed out. Port blocked or server down.",
  ECONNECTION: "Could not connect. Check host and port.",
  ECONNREFUSED: "Connection refused. Check the port (465 or 587).",
  ESOCKET: "Network/TLS error. Check the port and certificate.",
};

try {
  await transport.verify();
  console.log("\n[OK] Connected and logged in.");
  if (shouldSend) {
    const info = await transport.sendMail({
      from: `"Nomadic Ventures Website" <${user}>`,
      to,
      subject: "Nomadic Ventures \u2014 SMTP test",
      text: `SMTP test sent at ${new Date().toISOString()} from scripts/test-smtp.mjs.`,
    });
    console.log(`[OK] Test email sent to ${to} (id: ${info.messageId}).`);
  } else {
    console.log("     Run with --send to also send a test email.");
  }
  process.exit(0);
} catch (err) {
  const code = err?.code ?? "UNKNOWN";
  console.error(`\n[FAIL] ${code}: ${err?.message ?? err}`);
  if (HINTS[code]) console.error(`       ${HINTS[code]}`);
  process.exit(1);
}
