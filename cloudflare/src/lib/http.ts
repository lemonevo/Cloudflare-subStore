import type { Context } from "hono";

const SESSION_PREFIX = "ssc1";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function success(c: Context<{ Bindings: SubStoreEnv }>, data: unknown) {
  return c.json({ status: "success", data });
}

export function failed(c: Context<{ Bindings: SubStoreEnv }>, message: string, status = 400) {
  return c.json(
    {
      status: "failed",
      error: {
        code: status,
        message,
      },
    },
    status as 400,
  );
}

export async function isTokenValid(secret: string | undefined, input: string | undefined) {
  if (!secret) return false;
  if (!input) return false;

  const encoder = new TextEncoder();
  const [inputDigest, secretDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(input)),
    crypto.subtle.digest("SHA-256", encoder.encode(secret)),
  ]);
  return crypto.subtle.timingSafeEqual(inputDigest, secretDigest);
}

export function getAdminAuthConfig(env: SubStoreEnv) {
  const raw = env as unknown as Record<string, unknown>;
  const password = typeof raw.SUB_STORE_ADMIN_PASSWORD === "string" ? raw.SUB_STORE_ADMIN_PASSWORD.trim() : "";
  const username = typeof raw.SUB_STORE_ADMIN_USERNAME === "string" && raw.SUB_STORE_ADMIN_USERNAME.trim()
    ? raw.SUB_STORE_ADMIN_USERNAME.trim()
    : "admin";
  const signingSecret = (env.SUB_STORE_ADMIN_TOKEN || "").trim() || password;
  return {
    passwordEnabled: Boolean(password),
    username,
    password,
    signingSecret,
  };
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function hmacSign(secret: string, message: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return toBase64Url(new Uint8Array(sig));
}

const PBKDF2_ITERATIONS = 100000;

export async function hashAdminPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    keyMaterial,
    256,
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toBase64Url(salt)}$${toBase64Url(new Uint8Array(derived))}`;
}

export async function verifyAdminPasswordHash(password: string, storedHash: string) {
  const parts = String(storedHash || "").split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10000 || iterations > 500000) return false;
  try {
    const salt = fromBase64Url(parts[2]);
    const expected = fromBase64Url(parts[3]);
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const derived = new Uint8Array(await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      keyMaterial,
      expected.byteLength * 8,
    ));
    if (derived.byteLength !== expected.byteLength) return false;
    return crypto.subtle.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export async function createAdminSessionToken(env: SubStoreEnv, username: string) {
  const { signingSecret } = getAdminAuthConfig(env);
  if (!signingSecret) throw new Error("Admin signing secret is not configured");
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify({ u: username, iat: now, exp: expiresAt })));
  const unsigned = `${SESSION_PREFIX}.${payload}`;
  const signature = await hmacSign(signingSecret, unsigned);
  return {
    token: `${unsigned}.${signature}`,
    expiresAt,
  };
}

export async function verifyAdminSessionToken(env: SubStoreEnv, token: string | undefined) {
  if (!token || !token.startsWith(`${SESSION_PREFIX}.`)) return false;
  const { signingSecret } = getAdminAuthConfig(env);
  if (!signingSecret) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [prefix, payloadB64, sigB64] = parts;
  if (prefix !== SESSION_PREFIX || !payloadB64 || !sigB64) return false;

  const expectedSig = await hmacSign(signingSecret, `${prefix}.${payloadB64}`);
  if (!(await isTokenValid(expectedSig, sigB64))) return false;

  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64))) as { exp?: number };
    return typeof payload.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function getBearerToken(c: Context<{ Bindings: SubStoreEnv }>) {
  const authorization = c.req.header("authorization") || "";
  // The admin token is accepted from headers only; a ?token= query string would end up in logs and history.
  return authorization.match(/^Bearer\s+(.+)$/i)?.[1] || c.req.header("x-sub-store-token");
}

export async function requireAdmin(c: Context<{ Bindings: SubStoreEnv }>) {
  const bearer = getBearerToken(c);
  if (await isTokenValid(c.env.SUB_STORE_ADMIN_TOKEN, bearer)) return undefined;
  if (await verifyAdminSessionToken(c.env, bearer)) return undefined;
  return failed(c, "Admin token is invalid", 401);
}

export function applySecurityHeaders(response: Response) {
  // Copy into a new Response once so headers are mutable (ASSETS responses are immutable).
  const secured = new Response(response.body, response);
  const headers = secured.headers;
  headers.set(
    "Content-Security-Policy",
    "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'",
  );
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  return secured;
}
