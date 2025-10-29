"use server";

import {
  clearSessionCookie,
  createDemoAccount,
  createSession,
  deleteSessionByToken,
  getAccountByIdentifier,
  getActiveAccountFromCookies,
  revokeSessionsForAccount,
  setSessionCookie,
  verifyPassword,
  setAccountPassword,
} from "@/lib/demo-auth";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";

type IssueDemoAccountInput = {
  email: string;
  name?: string;
  username?: string;
  expiresInHours?: number;
  metadata?: Record<string, unknown>;
};

export async function signIn(identifier: string, password: string) {
  try {
    const account = await getAccountByIdentifier(identifier);

    if (!account || account.status !== "active") {
      return { success: false, error: "Invalid credentials" };
    }

    const now = new Date();
    if (new Date(account.expires_at) <= now) {
      return { success: false, error: "This demo account has expired." };
    }

    const passwordValid = verifyPassword(password, account.password_hash);

    if (!passwordValid) {
      return { success: false, error: "Invalid credentials" };
    }

    const headerList = await headers();
    const forwardedFor =
      headerList.get("x-forwarded-for") || headerList.get("x-real-ip");
    const ipAddress = forwardedFor?.split(",")[0]?.trim() ?? null;
    const userAgent = headerList.get("user-agent");

    const sessionResult = await createSession({
      accountId: account.id,
      accountExpiresAt: account.expires_at,
      ipAddress,
      userAgent,
    });

    if (!sessionResult.success) {
      return { success: false, error: sessionResult.error };
    }

    if (!sessionResult.session || !sessionResult.session.expires_at) {
      return { success: false, error: "Failed to create session" };
    }

    await setSessionCookie(sessionResult.token, sessionResult.session.expires_at);

    await Promise.all([revalidatePath("/"), revalidatePath("/dashboard")]);

    return {
      success: true,
      account: {
        id: account.id,
        username: account.username,
        email: account.email,
        expiresAt: account.expires_at,
      },
    };
  } catch (error) {
    console.error("Demo sign-in error:", error);
    const message =
      error && typeof error === "object" && "message" in error
        ? String((error as Error).message)
        : "Failed to sign in";
    return { success: false, error: message };
  }
}

export async function signOut(): Promise<{ success: boolean }> {
  const cookieStore = await cookies();
  const token = cookieStore.get("demo_session")?.value;

  if (token) {
    await deleteSessionByToken(token);
  }

  await clearSessionCookie();
  await Promise.all([revalidatePath("/"), revalidatePath("/dashboard")]);

  return { success: true };
}

export async function getCurrentUser() {
  return getActiveAccountFromCookies();
}

export async function issueDemoAccount(input: IssueDemoAccountInput) {
  const expiresInHours = input.expiresInHours ?? 72;
  const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

  const result = await createDemoAccount({
    email: input.email,
    username: input.username,
    issuedTo: input.name,
    expiresAt,
    metadata: input.metadata,
  });

  if (!result.success) {
    return { success: false, error: result.error };
  }

  await revokeSessionsForAccount(result.account.id);

  return {
    success: true,
    credentials: {
      username: result.account.username,
      email: result.account.email,
      password: result.password,
      expiresAt: result.account.expires_at,
    },
  };
}

export async function seedDemoAccount(params: {
  email: string;
  username?: string;
  password: string;
  issuedTo?: string;
  expiresInHours?: number;
  metadata?: Record<string, unknown>;
}) {
  const existing = await getAccountByIdentifier(params.email);

  if (!existing) {
    const hours = params.expiresInHours ?? 72;
    const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
    const created = await createDemoAccount({
      email: params.email,
      username: params.username,
      issuedTo: params.issuedTo,
      expiresAt,
      password: params.password,
      metadata: params.metadata,
    });

    if (!created.success) {
      return { success: false, error: created.error } as const;
    }

    return {
      success: true,
      account: {
        id: created.account.id,
        email: created.account.email,
        username: created.account.username,
        expiresAt: created.account.expires_at,
      },
      created: true,
    } as const;
  }

  const updated = await setAccountPassword(params.email, params.password);
  if (!updated.success) {
    return { success: false, error: updated.error } as const;
  }

  return {
    success: true,
    account: {
      id: existing.id,
      email: existing.email,
      username: existing.username,
      expiresAt: existing.expires_at,
    },
    created: false,
  } as const;
}
