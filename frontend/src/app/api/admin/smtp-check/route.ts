import { NextRequest, NextResponse } from "next/server";
import { verifyToken, unauthorizedResponse } from "@/lib/auth";
import { describeMailError, getMailConfig, sendTestEmail, verifyMailConnection } from "@/lib/mailer";

export const dynamic = "force-dynamic";

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!domain) return "***";
  return `${name.slice(0, 2)}***@${domain}`;
}

function safeConfig() {
  try {
    const c = getMailConfig();
    return { mode: c.mode, host: c.host, port: c.port, user: maskEmail(c.user), to: maskEmail(c.to) };
  } catch {
    return null;
  }
}

/** GET: verify SMTP connection + login (sends nothing). Admin only. */
export async function GET(request: NextRequest) {
  if (!verifyToken(request)) return unauthorizedResponse();

  try {
    await verifyMailConnection();
    return NextResponse.json({ success: true, config: safeConfig() });
  } catch (err) {
    const info = describeMailError(err);
    console.error(`[smtp-check] verify failed code=${info.code}: ${info.message}`);
    return NextResponse.json({ success: false, ...info, config: safeConfig() }, { status: 200 });
  }
}

/** POST: send a real test email to INQUIRY_TO_EMAIL. Admin only. */
export async function POST(request: NextRequest) {
  const admin = verifyToken(request);
  if (!admin) return unauthorizedResponse();

  try {
    await sendTestEmail(admin.email || admin.name || "admin");
    return NextResponse.json({ success: true, config: safeConfig() });
  } catch (err) {
    const info = describeMailError(err);
    console.error(`[smtp-check] test send failed code=${info.code}: ${info.message}`);
    return NextResponse.json({ success: false, ...info, config: safeConfig() }, { status: 200 });
  }
}
