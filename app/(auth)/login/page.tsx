"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";

function getSafeRedirectTarget(): string {
  if (typeof window === "undefined") return "/";
  const params = new URLSearchParams(window.location.search);
  const redirectParam = params.get("redirect");
  if (
    redirectParam &&
    redirectParam.startsWith("/") &&
    !redirectParam.startsWith("//")
  ) {
    return redirectParam;
  }
  return "/";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("សូមបញ្ចូលអ៊ីមែល និងលេខសម្ងាត់របស់អ្នក។");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          typeof data?.error === "string" && data.error.trim()
            ? data.error
            : "អ៊ីមែល ឬលេខសម្ងាត់មិនត្រឹមត្រូវ។ សូមព្យាយាមម្តងទៀត។"
        );
        return;
      }

      const target = getSafeRedirectTarget();
      router.replace(target);
      router.refresh();
      window.location.assign(target);
    } catch {
      setError("មិនអាចតភ្ជាប់ទៅ server បានទេ។ សូមព្យាយាមម្តងទៀត។");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-12">
      <div className="w-full max-w-[440px]">
        {/* Brand Logo & Title */}
        <div className="mb-8 flex flex-col items-center text-center">
          <img
            src="/images/ggear-logo.png"
            alt="GGEAR Logo"
            className="h-24 w-24 object-contain"
          />
          <h1 className="mt-3 text-base font-bold tracking-tight text-slate-900">
            GGEAR Fixed Asset Management System
          </h1>
        </div>

        {/* Login Form Card */}
        <div className="rounded-xl bg-[#F2F2F2] px-7 py-9 sm:px-9">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                ចូលប្រើប្រាស់
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@ggear.com.kh"
                className="w-full rounded-md border border-transparent bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E61E5A] focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/20"
              />
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-800"
              >
                លេខសម្ងាត់
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full rounded-md border border-transparent bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E61E5A] focus:outline-none focus:ring-2 focus:ring-[#E61E5A]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="mt-1.5 flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  ភ្លេចលេខសម្ងាត់
                </Link>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-[#E61E5A]"
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-[#E61E5A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#CF184E] active:bg-[#B81444] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>ចូលប្រើប្រាស់</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}