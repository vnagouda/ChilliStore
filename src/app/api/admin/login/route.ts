import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminConfigured,
  isSameOriginRequest,
  verifyAdminCredentials,
} from "@/lib/adminAuth";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  // Strict brute-force protection: max 5 attempts per 15 minutes per IP
  const rate = checkRateLimit(request, "admin-login", 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "Too many login attempts. Please try again in 15 minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Admin credentials are not configured yet. Run `npm run admin:hash` and add the 3 ADMIN_* lines to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      username?: unknown;
      password?: unknown;
    };
    const username =
      typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password || !verifyAdminCredentials(username, password)) {
      return NextResponse.json(
        { ok: false, message: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken(username);
    const response = NextResponse.json({ ok: true }, { status: 200 });
    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid login request." },
      { status: 400 }
    );
  }
}
