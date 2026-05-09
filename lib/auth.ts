import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "cosmo_horizon_auth";

export async function isAuthenticated() {
  const token = process.env.APP_AUTH_TOKEN;
  if (!token) return process.env.NODE_ENV === "development";
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value === token;
}

export async function requireAuth() {
  if (!(await isAuthenticated())) {
    redirect("/login");
  }
}

export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
