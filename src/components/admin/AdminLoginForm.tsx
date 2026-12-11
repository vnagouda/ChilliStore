"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock, ShieldAlert } from "lucide-react";

interface AdminLoginFormProps {
  isConfigured: boolean;
}

export function AdminLoginForm({ isConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };

      if (!res.ok || !data.ok) {
        setError(data.message ?? "Invalid credentials.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface text-on-surface flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-md flex flex-col gap-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 self-start font-label text-label-md text-on-surface-variant hover:text-secondary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Storefront</span>
        </Link>

        <div className="rounded-2xl bg-surface-container border border-outline-variant p-7 sm:p-8 flex flex-col gap-6 shadow-2xl shadow-black/70">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant">
              <Lock className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-secondary">
                Protected Admin Portal
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">
              Y V R Chilli Operations
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Sign in with your administrator credentials to manage harvest
              pricing, stock, and order requests.
            </p>
          </div>

          {!isConfigured && (
            <div className="rounded-xl bg-primary-container/35 border border-primary/50 p-4 flex items-start gap-2.5 text-body-sm text-on-primary-container">
              <ShieldAlert className="w-4 h-4 text-tertiary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md">Admin password not set yet</span>
                <p className="text-[12px] leading-relaxed">
                  Run <code className="font-mono text-secondary">npm run admin:hash</code> in
                  your terminal and paste the 3 generated <code className="font-mono">ADMIN_*</code>{" "}
                  lines into <code className="font-mono">.env.local</code>, then restart the server.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-username"
                className="font-label text-label-md text-on-surface-variant"
              >
                Admin Username
              </label>
              <input
                id="admin-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="yvradmin"
                className="w-full rounded-lg bg-surface-container-low border border-outline px-3.5 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-secondary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="font-label text-label-md text-on-surface-variant"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your strong password"
                className="w-full rounded-lg bg-surface-container-low border border-outline px-3.5 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-secondary focus:outline-none"
              />
            </div>

            {error && (
              <p className="font-body text-body-sm text-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !isConfigured}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 font-label text-label-lg transition-colors shadow-crimson-glow"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign In Securely</span>
              )}
            </button>
          </form>

          <p className="font-mono text-[11px] text-on-surface-variant text-center">
            Protected by scrypt hashing, HttpOnly SameSite=Strict sessions &amp; IP
            rate limiting.
          </p>
        </div>
      </div>
    </main>
  );
}
