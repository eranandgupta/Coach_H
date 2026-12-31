import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { AuthUser } from './middleware';

/**
 * PayGlocal (PayCollect hosted checkout) REST helpers: the second, international-card gateway.
 * Docs: https://payglocal.in/docs/llms.txt
 *
 * Settings, from the environment or else from ~/payglocal/settings.env on the server (KEY=value lines,
 * chmod 600, outside public_html). Hostinger's API can only replace every env var at once, so the live
 * site uses the file. It is read on each call: edits apply without a restart.
 *   PAYGLOCAL_ENABLED         "true" shows the option to everyone, "admin" only to a signed-in admin
 *                             (for a live test). Anything else hides it and create-order refuses it.
 *   PAYGLOCAL_ENV             "production" or "sandbox" (default: sandbox, so a missing var never charges)
 *   PAYGLOCAL_MERCHANT_ID     MID (part after the first "_" in the private key's filename)
 *   PAYGLOCAL_PRIVATE_KEY     our RSA private key: the .pem file, base64 encoded on one line
 *   PAYGLOCAL_PRIVATE_KEY_ID  part before the first "_" in the private key's filename
 *   PAYGLOCAL_PUBLIC_KEY      PayGlocal Common Certificate: the .pem file, base64 encoded on one line
 *   PAYGLOCAL_PUBLIC_KEY_ID   part before the first "_" in that file's name
 */

function readSettingsFile(name: string): Record<string, string> {
  try {
    // Not os.homedir(): Hostinger starts the app with HOME set to the domain's folder.
    const text = fs.readFileSync(path.join(os.userInfo().homedir, 'payglocal', name), 'utf8');
    return Object.fromEntries(
      text.split('\n').flatMap((line) => {
        const m = line.match(/^(PAYGLOCAL_[A-Z_]+)=(.*)$/);
        return m ? [[m[1], m[2].trim()]] : [];
      })
    );
  } catch {
    return {}; // no file: PayGlocal is simply not set up here
  }
}

// switch.txt holds only PAYGLOCAL_ENABLED and wins over settings.env. It is separate because
// Hostinger's file tools refuse to edit a file that contains secrets.
const fileSettings = () => ({ ...readSettingsFile('settings.env'), ...readSettingsFile('switch.txt') });

export function payglocalSetting(name: string): string | undefined {
  return process.env[name]?.trim() || fileSettings()[name] || undefined;
}

export function payglocalAvailableTo(user: AuthUser | null): boolean {
  const flag = payglocalSetting('PAYGLOCAL_ENABLED');
  return flag === 'true' || (flag === 'admin' && user?.role === 'admin');
}

const baseUrl = () =>
  payglocalSetting('PAYGLOCAL_ENV') === 'production' ? 'https://api.prod.payglocal.in' : 'https://api.uat.payglocal.in';

const TOKEN_LIFETIME_MS = 300_000;

export class PayglocalError extends Error {
  constructor(message: string, public status: number, public body: any) {
    super(message);
  }
}

function env(name: string): string {
  const value = payglocalSetting(name);
  if (!value) throw new Error(`${name} not configured`);
  return value;
}

/** Accepts the PEM as base64 (one line, safe in hosting panels) or as raw text. */
function pem(name: string): string {
  const value = env(name);
  return value.includes('-----BEGIN') ? value.replace(/\\n/g, '\n') : Buffer.from(value, 'base64').toString('utf8');
}

const b64url = (data: string | Buffer) => Buffer.from(data).toString('base64url');

/** Compact JWE (RSA-OAEP-256 + A128CBC-HS256, RFC 7518 §5.2) that only PayGlocal can read. */
function encryptPayload(payload: string): string {
  const header = b64url(JSON.stringify({
    alg: 'RSA-OAEP-256',
    enc: 'A128CBC-HS256',
    iat: String(Date.now()),
    exp: TOKEN_LIFETIME_MS,
    kid: env('PAYGLOCAL_PUBLIC_KEY_ID'),
    'issued-by': env('PAYGLOCAL_MERCHANT_ID'),
  }));
  const key = crypto.randomBytes(32); // first half authenticates, second half encrypts
  const iv = crypto.randomBytes(16);
  const wrappedKey = crypto.publicEncrypt(
    { key: pem('PAYGLOCAL_PUBLIC_KEY'), padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
    key
  );
  const cipher = crypto.createCipheriv('aes-128-cbc', key.subarray(16), iv);
  const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const aad = Buffer.from(header, 'ascii');
  const aadBits = Buffer.alloc(8);
  aadBits.writeBigUInt64BE(BigInt(aad.length * 8));
  const tag = crypto
    .createHmac('sha256', key.subarray(0, 16))
    .update(Buffer.concat([aad, iv, ciphertext, aadBits]))
    .digest()
    .subarray(0, 16);
  return [header, b64url(wrappedKey), b64url(iv), b64url(ciphertext), b64url(tag)].join('.');
}

/** Compact JWS (RS256) over the SHA-256 digest of `content`: the JWE body, or the path for a GET. */
function signDigest(content: string): string {
  const now = Date.now();
  const mid = env('PAYGLOCAL_MERCHANT_ID');
  const header = b64url(JSON.stringify({
    'issued-by': mid,
    alg: 'RS256',
    kid: env('PAYGLOCAL_PRIVATE_KEY_ID'),
    'x-gl-merchantId': mid,
    'x-gl-enc': 'true',
    'is-digested': 'true',
  }));
  const payload = b64url(JSON.stringify({
    digest: crypto.createHash('sha256').update(content).digest('base64'),
    digestAlgorithm: 'SHA-256',
    exp: now + TOKEN_LIFETIME_MS,
    iat: String(now),
  }));
  const signature = crypto.sign('RSA-SHA256', Buffer.from(`${header}.${payload}`), pem('PAYGLOCAL_PRIVATE_KEY'));
  return `${header}.${payload}.${b64url(signature)}`;
}

async function pgFetch<T>(path: string, body?: unknown): Promise<T> {
  const jwe = body === undefined ? undefined : encryptPayload(JSON.stringify(body));
  const res = await fetch(`${baseUrl()}${path}`, {
    method: jwe ? 'POST' : 'GET',
    headers: { 'Content-Type': 'text/plain', 'x-gl-token-external': signDigest(jwe ?? path) },
    body: jwe,
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new PayglocalError(data?.message || `PayGlocal ${res.status}`, res.status, data);
  return data as T;
}

export interface PayglocalInitiateResponse {
  gid: string;
  status: string;
  data?: { redirectUrl?: string; statusUrl?: string; merchantTxnId?: string };
}

export interface PayglocalStatusResponse {
  gid: string;
  status: string;
  message?: string;
  data?: Record<string, any>;
}

export function initiatePayglocalPayment(body: Record<string, unknown>) {
  return pgFetch<PayglocalInitiateResponse>('/gl/v1/payments/initiate/paycollect', body);
}

/** `id` is PayGlocal's gid. The only source of truth for whether money was taken. */
export function getPayglocalStatus(id: string) {
  return pgFetch<PayglocalStatusResponse>(`/gl/v1/payments/${encodeURIComponent(id)}/status`);
}
