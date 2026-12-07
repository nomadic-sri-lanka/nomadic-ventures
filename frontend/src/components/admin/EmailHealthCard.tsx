"use client";

import { useState } from "react";
import axios from "axios";
import { Mail, Loader2, CheckCircle2, XCircle, Send, PlugZap } from "lucide-react";

interface CheckResult {
  success: boolean;
  code?: string;
  hint?: string;
  message?: string;
  config?: { mode: string; host: string; port: number; user: string; to: string } | null;
}

export default function EmailHealthCard() {
  const [busy, setBusy] = useState<"verify" | "send" | null>(null);
  const [result, setResult] = useState<(CheckResult & { action: "verify" | "send" }) | null>(null);

  const run = async (action: "verify" | "send") => {
    setBusy(action);
    setResult(null);
    try {
      const res =
        action === "verify"
          ? await axios.get<CheckResult>("/api/admin/smtp-check")
          : await axios.post<CheckResult>("/api/admin/smtp-check");
      setResult({ ...res.data, action });
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      setResult({
        success: false,
        action,
        code: status === 401 ? "UNAUTHORIZED" : "REQUEST_FAILED",
        hint: status === 401 ? "Your session expired. Please log in again." : "Could not reach the server.",
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50 text-amber-500">
            <Mail size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0A1128]">Inquiry Email</h3>
            <p className="text-xs text-gray-500 mt-0.5">Check that website inquiry emails can be delivered</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => run("verify")}
            disabled={busy !== null}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-[#0A1128] hover:bg-gray-50 disabled:opacity-60"
          >
            {busy === "verify" ? <Loader2 size={16} className="animate-spin" /> : <PlugZap size={16} />}
            Test connection
          </button>
          <button
            onClick={() => run("send")}
            disabled={busy !== null}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4B942] hover:bg-[#e0a83b] text-sm font-semibold text-black disabled:opacity-60"
          >
            {busy === "send" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            Send test email
          </button>
        </div>
      </div>

      {result && (
        <div
          className={`rounded-xl p-4 text-sm border ${
            result.success ? "bg-emerald-50 border-emerald-100 text-emerald-800" : "bg-red-50 border-red-100 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {result.success ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {result.success
              ? result.action === "verify"
                ? "Connection and login OK"
                : `Test email sent to ${result.config?.to ?? "the inquiry inbox"}`
              : `Failed (${result.code})`}
          </div>
          {!result.success && result.hint && <p className="mt-1">{result.hint}</p>}
          {!result.success && result.message && <p className="mt-1 text-xs opacity-70 break-words">{result.message}</p>}
          {result.config && (
            <p className="mt-2 text-xs opacity-70">
              Server: {result.config.host}:{result.config.port} · Login: {result.config.user} · Delivers to: {result.config.to}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
