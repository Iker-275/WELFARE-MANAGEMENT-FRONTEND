export const PUBLIC_AUTH_ENDPOINTS: ReadonlySet<string> =
  new Set([
    "/auth/register",
    "/auth/verify-email",
    "/auth/login",
    "/auth/verify-login",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/auth/onboarding/request",
    "/auth/onboarding/complete",
  ]);

export function isPublicAuthRequest(
  url?: string,
): boolean {
  const path = (url ?? "")
    .split("?")[0]
    .replace(/\/+$/, "");

  return PUBLIC_AUTH_ENDPOINTS.has(path);
}