"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { api, ApiError } from "@/lib/api";
import type { AuthTokens, User } from "@/lib/auth-cookies";
import { type FormState, LoginSchema, RegisterSchema } from "@/lib/definitions";
import { clearSession, saveSession } from "@/lib/session";

type AuthResponse = { user: User; tokens: AuthTokens };

/** Only internal paths: otherwise ?next=https://evil.com is an open redirect */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/\\")
    ? next
    : "/dashboard";
}

function apiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429)
      return "Too many attempts. Please wait a minute and try again.";
    if (error.status < 500) return error.messages.join(". ");
  }
  console.error(error);
  return "The service is temporarily unavailable. Please try again later.";
}

export async function register(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = RegisterSchema.safeParse(Object.fromEntries(formData));
  const email = String(formData.get("email") ?? "");
  if (!parsed.success)
    return { errors: z.flattenError(parsed.error).fieldErrors, email };

  try {
    const { tokens } = await api<AuthResponse>("/auth/register", {
      method: "POST",
      auth: false,
      body: JSON.stringify({
        email: parsed.data.email,
        password: parsed.data.password,
      }),
    });
    await saveSession(tokens);
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      return { errors: { email: ["This email is already registered"] }, email };
    }
    return { message: apiErrorMessage(error), email };
  }
  redirect(safeNext(formData.get("next")));
}

export async function login(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = LoginSchema.safeParse(Object.fromEntries(formData));
  const email = String(formData.get("email") ?? "");
  if (!parsed.success)
    return { errors: z.flattenError(parsed.error).fieldErrors, email };

  try {
    const { tokens } = await api<AuthResponse>("/auth/login", {
      method: "POST",
      auth: false,
      body: JSON.stringify(parsed.data),
    });
    await saveSession(tokens);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return { message: "Incorrect email or password", email };
    }
    return { message: apiErrorMessage(error), email };
  }
  redirect(safeNext(formData.get("next")));
}

export async function logout(): Promise<void> {
  // Revoke the session on the backend; clear cookies even if the access token already expired
  await api("/auth/logout", { method: "POST", signal: AbortSignal.timeout(3000) }).catch(() => undefined);
  await clearSession();
  redirect("/login");
}

export type RecoveryState = { success?: boolean; message?: string; email?: string };
export async function requestPasswordReset(_state: RecoveryState, data: FormData): Promise<RecoveryState> {
  const email = String(data.get("email") ?? "").trim().toLowerCase();
  if (!z.email().max(320).safeParse(email).success) return { email, message: "Enter a valid email address" };
  try {
    await api("/auth/forgot-password", { method: "POST", auth: false, body: JSON.stringify({ email }) });
    return { success: true, email };
  } catch (error) { return { email, message: apiErrorMessage(error) }; }
}
export async function resetPassword(_state: RecoveryState, data: FormData): Promise<RecoveryState> {
  const password = String(data.get("password") ?? "");
  const parsed = RegisterSchema.safeParse({ email: "validation@example.com", password, confirmPassword: data.get("confirmPassword"), acceptTerms: "on" });
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  const token = String(data.get("token") ?? "");
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return { message: "This reset link is invalid. Request a new one." };
  try {
    await api("/auth/reset-password", { method: "POST", auth: false, body: JSON.stringify({ token, password }) });
    await clearSession();
    return { success: true };
  } catch (error) { return { message: apiErrorMessage(error) }; }
}

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
export type EmailLinkResult = { ok: boolean; message: string };
/** Opens a link from an email: confirming the address after sign-up, or the new address after a change. */
export async function confirmEmailLink(kind: "verify" | "change", token: string): Promise<EmailLinkResult> {
  if (!TOKEN_RE.test(token)) return { ok: false, message: "This link is incomplete. Open the full link from your email." };
  try {
    const { message } = await api<{ message: string }>(kind === "verify" ? "/auth/verify-email" : "/auth/confirm-email-change", {
      method: "POST", auth: false, body: JSON.stringify({ token }),
    });
    return { ok: true, message };
  } catch (error) { return { ok: false, message: apiErrorMessage(error) }; }
}

export type AccountState = { ok?: boolean; message?: string; newEmail?: string };
export async function resendVerification(): Promise<AccountState> {
  try {
    const { message } = await api<{ message: string }>("/auth/resend-verification", { method: "POST" });
    revalidatePath("/dashboard", "layout");
    return { ok: true, message };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    return { message: apiErrorMessage(error) };
  }
}

export async function requestEmailChange(_state: AccountState, data: FormData): Promise<AccountState> {
  const newEmail = String(data.get("newEmail") ?? "").trim().toLowerCase();
  const password = String(data.get("password") ?? "");
  if (!z.email().max(320).safeParse(newEmail).success) return { newEmail, message: "Enter a valid email address" };
  if (!password) return { newEmail, message: "Enter your current password" };
  try {
    const { message } = await api<{ message: string }>("/auth/change-email", {
      method: "POST", body: JSON.stringify({ newEmail, password }),
    });
    return { ok: true, message };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    return { newEmail, message: apiErrorMessage(error) };
  }
}

export type ClosureQuote = { unusedCredits: number; refundCents: number; activeGenerations: number; currency: string; refundDays: { min: number; max: number } };
export async function closeAccount(_state: AccountState, data: FormData): Promise<AccountState> {
  const password = String(data.get("password") ?? "");
  if (!password) return { message: "Enter your current password" };
  if (data.get("confirm") !== "on") return { message: "Confirm that you understand this cannot be undone" };
  try {
    await api("/account/close", { method: "POST", body: JSON.stringify({ password, confirm: true }) });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    return { message: apiErrorMessage(error) };
  }
  await clearSession();
  redirect("/account-closed");
}

const NewPassword = RegisterSchema.shape.password;
/** Account page: change the password. This device gets fresh tokens, every other session is signed out. */
export async function changePassword(_state: AccountState, data: FormData): Promise<AccountState & { errors?: Partial<Record<"currentPassword" | "newPassword" | "confirmPassword", string[]>> }> {
  const currentPassword = String(data.get("currentPassword") ?? "");
  const newPassword = String(data.get("newPassword") ?? "");
  const confirmPassword = String(data.get("confirmPassword") ?? "");
  if (!currentPassword) return { errors: { currentPassword: ["Enter your current password"] } };
  const checked = NewPassword.safeParse(newPassword);
  if (!checked.success) return { errors: { newPassword: [checked.error.issues[0].message] } };
  if (newPassword !== confirmPassword) return { errors: { confirmPassword: ["Passwords do not match"] } };
  if (newPassword === currentPassword) return { errors: { newPassword: ["Choose a new password that is different from the current one"] } };
  try {
    const { tokens } = await api<{ tokens: AuthTokens }>("/auth/change-password", {
      method: "POST", body: JSON.stringify({ currentPassword, newPassword }),
    });
    await saveSession(tokens);
    return { ok: true, message: "Your password was changed. Other devices were signed out, and we sent a notice to your email." };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    if (error instanceof ApiError && error.status === 400 && /current password/i.test(error.messages.join(" ")))
      return { errors: { currentPassword: ["Current password is incorrect"] } };
    return { message: apiErrorMessage(error) };
  }
}
