import "server-only";
import { redirect } from "next/navigation";
import { authFetch, getToken } from "./buzzer-api";
import type { CurrentUser, UserRole } from "../types/user";

export async function getCurrentUser(token?: string): Promise<CurrentUser | null> {
  const sessionToken = token ?? (await getToken());
  if (!sessionToken) return null;

  const response = await authFetch(sessionToken, "/auth/me");
  if (!response?.ok) return null;

  const user = await response.json().catch(() => null);
  if (typeof user?.id !== "string") return null;
  return user as CurrentUser;
}

// For protected pages: only an expired or rejected token sends the user to /login.
// A network error or a 5xx (e.g. the API host waking up) throws so the error boundary can offer a retry
// instead of logging the user out.
export async function requireSessionUser(token: string): Promise<CurrentUser> {
  const response = await authFetch(token, "/auth/me");
  if (response?.status === 401 || response?.status === 403) redirect("/login");
  if (!response?.ok) throw new Error("No se pudo conectar con el servidor.");

  const user = await response.json().catch(() => null);
  if (typeof user?.id !== "string") throw new Error("El servidor respondió algo inesperado.");
  return user as CurrentUser;
}

export async function getUserRole(token?: string): Promise<UserRole | null> {
  const user = await getCurrentUser(token);
  return user?.role === "merchant" || user?.role === "consumer" ? user.role : null;
}

export function homeForRole(role: UserRole | null) {
  if (role === "merchant") return "/restaurant";
  if (role === "consumer") return "/usuario/inicio";
  return "/";
}
