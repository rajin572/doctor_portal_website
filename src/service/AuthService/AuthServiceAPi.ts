"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { fetchWithAuth } from "@/lib/fetchWraper";
import { AUTH_COOKIE } from "@/lib/authCookie";
import { decodedToken } from "@/utils/jwt";
import type { IJwtPayload } from "@/types";

const isProduction = process.env.NODE_ENV === "production";

type LoginBody = { email: string; password: string };
type LoginData = { accessToken: string; user: { fullName: string; email: string; role: string } };

/**
 * Login server action. Calls POST /auth/login, accepts only role "admin", stores the token in an
 * httpOnly cookie (never readable by browser JS) and returns the envelope without the token.
 */
export const loginUser = async (req: { body: LoginBody }) => {
  const forwardedFor = (await headers()).get("x-forwarded-for") ?? "";
  const result = await fetchWithAuth<LoginData>("/auth/login", {
    method: "POST",
    body: req.body,
    token: null,
    headers: forwardedFor ? { "X-Forwarded-For": forwardedFor } : {},
  });

  if (!result.success) {
    return { success: false, status: result.status, message: result.message, errorSources: result.errorSources };
  }

  const payload = decodedToken(result.data.accessToken) as IJwtPayload | null;
  if (!payload || payload.role !== "admin") {
    return { success: false, status: 403, message: "This account doesn't have admin access." };
  }

  (await cookies()).set(AUTH_COOKIE, result.data.accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    expires: new Date(payload.exp * 1000),
  });

  return { success: true, status: 200, message: `Signed in as ${payload.fullName}` };
};

export const getCurrentUser = async (): Promise<IJwtPayload | null> => {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return decodedToken(token) as IJwtPayload | null;
};

export const logout = async () => {
  (await cookies()).delete(AUTH_COOKIE);
  redirect("/login");
};
