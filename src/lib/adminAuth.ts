import { timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";

export function verifyAdminAuth(request: NextRequest): {
  authorized: boolean;
  passwordConfigured: boolean;
} {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) {
    // Allow access when ADMIN_PASSWORD is not configured yet (UI shows warning)
    return { authorized: true, passwordConfigured: false };
  }

  const provided = request.headers.get("x-admin-password") || "";
  const a = Buffer.from(provided);
  const b = Buffer.from(configuredPassword);

  if (a.length !== b.length) {
    return { authorized: false, passwordConfigured: true };
  }

  return {
    authorized: timingSafeEqual(a, b),
    passwordConfigured: true,
  };
}
