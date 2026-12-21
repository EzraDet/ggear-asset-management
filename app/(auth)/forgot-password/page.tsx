"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { z } from "zod";

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("សូមបញ្ចូលអ៊ីមែលឱ្យបានត្រឹមត្រូវ។"),
});

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.flatten().fieldErrors.email?.[0] ??
          "សូមបញ្ចូលអ៊ីមែលឱ្យបានត្រឹមត្រូវ។",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Replace with Supabase auth.resetPasswordForEmail() or backend endpoint when wired.
      await new Promise((resolve) => setTimeout(resolve, 400));
      setSubmittedEmail(parsed.data.email.toLowerCase());
    } catch {
      setErrorMessage("មិនអាចផ្ញើសំណើបានទេ សូមព្យាយាមម្តងទៀត។");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <img
            src="/images/ggear-logo.png"
            alt="GGEAR Logo"
            className="h-10 w-10 object-contain"
          />
          <div>
            <h1 className="font-[family-name:var(--font-kantumruy)] text-lg font-bold text-slate-900">
              ភ្លេចពាក្យសម្ងាត់
            </h1>
            <p className="text-xs text-slate-500">
              GGEAR Fixed Asset Management System
            </p>
          </div>
        </div>

        {submittedEmail ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">បានផ្ញើតំណកំណត់ពាក្យសម្ងាត់</p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                  ប្រសិនបើគណនី <span className="font-medium">{submittedEmail}</span>{" "}
                  មាននៅក្នុងប្រព័ន្ធ សូមពិនិត្យប្រអប់សំបុត្ររបស់អ្នក។
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSubmittedEmail(null);
                setEmail("");
              }}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              សាកល្បងអ៊ីមែលផ្សេងទៀត
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} method="post" className="space-y-4" noValidate>
            <p className="text-sm leading-relaxed text-slate-600">
              បញ្ចូលអ៊ីមែលគណនីរបស់អ្នក ដើម្បីទទួលបានការណែនាំសម្រាប់កំណត់ពាក្យសម្ងាត់ឡើងវិញ។
            </p>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                អ៊ីមែល (Email)
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ggear.com.kh"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E61E5A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/15"
                />
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-[#E61E5A]"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E61E5A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#CF184E] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSubmitting ? "កំពុងផ្ញើ..." : "ផ្ញើសំណើកំណត់ឡើងវិញ"}</span>
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#E61E5A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>ត្រឡប់ទៅទំព័រចូលប្រើប្រាស់</span>
          </Link>
        </div>
      </div>
    </div>
  );
}