export type AuthRole = "user" | "operator" | "admin";

export const DASHBOARD_BY_ROLE: Record<AuthRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export function isAuthRole(value: unknown): value is AuthRole {
  return value === "user" || value === "operator" || value === "admin";
}

export function getDashboardPathForRole(role: unknown): string {
  return isAuthRole(role) ? DASHBOARD_BY_ROLE[role] : DASHBOARD_BY_ROLE.user;
}

export function getSafeNextPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.includes("\\")) return null;
  return value;
}

export function isNextPathAllowedForRole(nextPath: string, role: unknown): boolean {
  if (!isAuthRole(role)) return false;

  const roleAreaMatch = nextPath.match(/^\/dashboard\/(user|operator|admin)(?:\/|$)/);
  if (roleAreaMatch) return roleAreaMatch[1] === role;

  if (nextPath === "/dashboard" || nextPath.startsWith("/dashboard/")) {
    // Shared dashboard routes (e.g. profile) are allowed for any authenticated role.
    return nextPath === "/dashboard/profile" || nextPath.startsWith("/dashboard/profile/");
  }

  // Avoid sending authenticated users back to auth pages.
  if (
    nextPath === "/login" ||
    nextPath.startsWith("/login?") ||
    nextPath === "/register" ||
    nextPath.startsWith("/register?") ||
    nextPath === "/auth/callback" ||
    nextPath.startsWith("/auth/callback?")
  ) {
    return false;
  }

  return true;
}

export function getPostAuthDestination(nextValue: string | null | undefined, role: unknown): string {
  const nextPath = getSafeNextPath(nextValue);
  if (nextPath && isNextPathAllowedForRole(nextPath, role)) return nextPath;
  return getDashboardPathForRole(role);
}
