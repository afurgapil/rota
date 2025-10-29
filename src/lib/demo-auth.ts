import "server-only";

import { cookies } from "next/headers";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SESSION_COOKIE_NAME = "demo_session";
const DEFAULT_SESSION_TTL_HOURS = 24;

type DemoAccountRecord = {
  id: string;
  email: string;
  username: string;
  password_hash: string;
  expires_at: string;
  issued_to: string | null;
  status: "active" | "inactive" | "expired";
  created_at: string;
  metadata: Record<string, unknown> | null;
};

type DemoSessionRecord = {
  id: string;
  account_id: string;
  token_hash: string;
  expires_at: string;
  created_at: string;
  ip_address: string | null;
  user_agent: string | null;
  account?: DemoAccountRecord;
};

export type DemoAccount = {
  id: string;
  email: string;
  username: string;
  expiresAt: string;
  issuedTo?: string | null;
  status: "active" | "inactive" | "expired";
};

let serviceClient: SupabaseClient | null = null;

function getServiceClient(): SupabaseClient {
  if (serviceClient) {
    return serviceClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not configured");
  }

  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  }

  serviceClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return serviceClient;
}

function deriveKey(password: string, saltHex?: string) {
  const salt = saltHex ? Buffer.from(saltHex, "hex") : randomBytes(16);
  const derivedKey = scryptSync(password, salt, 64);
  return { salt, derivedKey };
}

export function hashPassword(password: string): string {
  const { salt, derivedKey } = deriveKey(password);
  return `${salt.toString("hex")}:${derivedKey.toString("hex")}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [saltHex, keyHex] = storedHash.split(":");
  if (!saltHex || !keyHex) {
    // Development fallback: allow plaintext matches when password isn't hashed
    if (process.env.NODE_ENV !== "production") {
      return password === storedHash;
    }
    return false;
  }

  const { derivedKey } = deriveKey(password, saltHex);
  const storedKey = Buffer.from(keyHex, "hex");

  return timingSafeEqual(derivedKey, storedKey);
}

export function generateRandomPassword(length = 12) {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*";
  const bytes = randomBytes(length);
  let password = "";

  for (let i = 0; i < length; i++) {
    password += chars[bytes[i] % chars.length];
  }

  return password;
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function resolveSessionTtlHours(): number {
  const raw = process.env.DEMO_SESSION_TTL_HOURS;
  if (!raw) return DEFAULT_SESSION_TTL_HOURS;

  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_SESSION_TTL_HOURS;
}

function sanitizeIdentifier(identifier: string): string {
  return identifier.trim().toLowerCase();
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
}

async function generateUniqueUsernameFromEmail(email: string) {
  const base = slugify(email.split("@")[0] ?? "demo");

  for (let attempt = 0; attempt < 6; attempt++) {
    const suffix = randomBytes(2).toString("hex");
    const candidate = slugify(`${base}-${suffix}`);
    const existing = await getAccountByIdentifier(candidate);
    if (!existing) {
      return candidate;
    }
  }

  throw new Error("Unable to generate unique username");
}

export async function getAccountByIdentifier(
  identifier: string,
): Promise<DemoAccountRecord | null> {
  const client = getServiceClient();
  const normalized = sanitizeIdentifier(identifier);

  const query = client
    .from("demo_accounts")
    .select("*")
    .limit(1);

  if (normalized.includes("@")) {
    query.eq("email", normalized);
  } else {
    query.eq("username", normalized);
  }

  const { data, error } = await query.maybeSingle<DemoAccountRecord>();

  if (error) {
    console.error("Failed to fetch demo account:", error);
    return null;
  }

  return data ?? null;
}

export async function createDemoAccount(params: {
  email: string;
  username?: string;
  issuedTo?: string;
  expiresAt: Date;
  password?: string;
  metadata?: Record<string, unknown>;
}): Promise<
  | { success: true; account: DemoAccountRecord; password: string }
  | { success: false; error: string }
> {
  const client = getServiceClient();
  const password = params.password ?? generateRandomPassword();
  const emailNormalized = sanitizeIdentifier(params.email);
  const requestedUsername = params.username?.trim().toLowerCase();
  const username = requestedUsername
    ? slugify(requestedUsername)
    : await generateUniqueUsernameFromEmail(emailNormalized);
  const expiresAtIso = params.expiresAt.toISOString();

  const existingUsername = await getAccountByIdentifier(username);
  if (existingUsername) {
    return { success: false, error: "Username already exists" };
  }

  const existingEmail = await getAccountByIdentifier(emailNormalized);
  if (existingEmail) {
    return { success: false, error: "Email already has a demo account" };
  }

  const { data, error } = await client
    .from("demo_accounts")
    .insert({
      email: emailNormalized,
      username,
      password_hash: hashPassword(password),
      expires_at: expiresAtIso,
      issued_to: params.issuedTo ?? null,
      status: "active",
      metadata: params.metadata ?? null,
    })
    .select("*")
    .single<DemoAccountRecord>();

  if (error || !data) {
    console.error("Failed to create demo account:", error);
    return { success: false, error: error?.message ?? "Unable to create account" };
  }

  return { success: true, account: data, password };
}

export async function createSession(params: {
  accountId: string;
  accountExpiresAt: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const client = getServiceClient();
  const sessionToken = generateSessionToken();
  const sessionHash = hashToken(sessionToken);
  const ttlHours = resolveSessionTtlHours();

  const now = new Date();
  const sessionExpiry = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);
  const accountExpiry = new Date(params.accountExpiresAt);
  const expiresAt =
    sessionExpiry < accountExpiry ? sessionExpiry : accountExpiry;

  const { data, error } = await client
    .from("demo_sessions")
    .insert({
      account_id: params.accountId,
      token_hash: sessionHash,
      expires_at: expiresAt.toISOString(),
      ip_address: params.ipAddress ?? null,
      user_agent: params.userAgent ?? null,
    })
    .select("*")
    .single<DemoSessionRecord>();

  if (error || !data) {
    console.error("Failed to create demo session:", error);
    return { success: false, error: error?.message ?? "Unable to create session" };
  }

  return { success: true, token: sessionToken, session: data };
}

export async function getSessionByToken(token: string) {
  const client = getServiceClient();
  const tokenHash = hashToken(token);

  const { data, error } = await client
    .from("demo_sessions")
    .select("*, account:demo_accounts(*)")
    .eq("token_hash", tokenHash)
    .maybeSingle<DemoSessionRecord>();

  if (error) {
    console.error("Failed to fetch demo session:", error);
    return null;
  }

  if (!data) {
    return null;
  }

  return data;
}

export async function deleteSessionByToken(token: string) {
  const client = getServiceClient();
  const tokenHash = hashToken(token);

  const { error } = await client
    .from("demo_sessions")
    .delete()
    .eq("token_hash", tokenHash);

  if (error) {
    console.error("Failed to delete demo session:", error);
  }
}

export async function setSessionCookie(token: string, expiresAt: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getActiveAccountFromCookies(): Promise<DemoAccount | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const session = await getSessionByToken(token);

  if (!session || !session.account) {
    await clearSessionCookie();
    return null;
  }

  const now = Date.now();
  const sessionExpires = new Date(session.expires_at).getTime();
  const accountExpires = new Date(session.account.expires_at).getTime();

  if (Number.isNaN(sessionExpires) || Number.isNaN(accountExpires)) {
    await deleteSessionByToken(token);
    await clearSessionCookie();
    return null;
  }

  if (now >= sessionExpires || now >= accountExpires) {
    await deleteSessionByToken(token);
    await clearSessionCookie();
    return null;
  }

  return {
    id: session.account.id,
    email: session.account.email,
    username: session.account.username,
    expiresAt: session.account.expires_at,
    issuedTo: session.account.issued_to,
    status: session.account.status,
  };
}

export async function revokeSessionsForAccount(accountId: string) {
  const client = getServiceClient();
  const { error } = await client
    .from("demo_sessions")
    .delete()
    .eq("account_id", accountId);

  if (error) {
    console.error("Failed to revoke demo sessions:", error);
  }
}

export async function setAccountPassword(
  identifier: string,
  newPassword: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const client = getServiceClient();
  const account = await getAccountByIdentifier(identifier);

  if (!account) {
    return { success: false, error: "Account not found" };
  }

  const hashed = hashPassword(newPassword);

  const { error } = await client
    .from("demo_accounts")
    .update({ password_hash: hashed, status: "active" })
    .eq("id", account.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
