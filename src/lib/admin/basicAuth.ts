/**
 * The /admin password check, shared by the request gate (src/proxy.ts) and the
 * admin server actions.
 */
export type AdminAccess = "ok" | "denied" | "unconfigured";

export function checkAdminHeader(header: string | null): AdminAccess {
  const expectedPass = process.env.ADMIN_PASSWORD;
  const expectedUser = process.env.ADMIN_USER || "admin";
  // No password set: open in development, closed in production.
  if (!expectedPass) return process.env.NODE_ENV === "production" ? "unconfigured" : "ok";

  if (header?.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const sep = decoded.indexOf(":");
      if (decoded.slice(0, sep) === expectedUser && decoded.slice(sep + 1) === expectedPass) return "ok";
    } catch {
      // Malformed header: denied below.
    }
  }
  return "denied";
}
