import type { User } from '../shared/types'
import type { SessionRow } from './db'

export type Env = {
  ASSETS: Fetcher
  DB?: D1Database
  GOOGLE_CLIENT_ID?: string
  APP_ORIGIN?: string
}

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]'])
export const SESSION_COOKIE = 'stride_session'
const SESSION_SECONDS = 30 * 24 * 60 * 60
const GOOGLE_CERTS = 'https://www.googleapis.com/oauth2/v3/certs'

export function isLoopback(request: Request): boolean {
  return LOOPBACK.has(new URL(request.url).hostname)
}

// Local preview signs in one preview user, only on your own machine and only
// when no Google client ID is set. Hosted origins never use this fallback.
export function isLocalPreview(request: Request, env: Env): boolean {
  return !env.GOOGLE_CLIENT_ID && isLoopback(request)
}

function decodeBytes(part: string): Uint8Array<ArrayBuffer> {
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function decodeJson(part: string): unknown {
  return JSON.parse(new TextDecoder().decode(decodeBytes(part)))
}

type GoogleKey = JsonWebKey & { kid?: string }
let certs: { keys: GoogleKey[]; expiresAt: number } | null = null

async function googleKeys(force = false): Promise<GoogleKey[]> {
  if (!force && certs && certs.expiresAt > Date.now()) return certs.keys
  const response = await fetch(GOOGLE_CERTS)
  if (!response.ok) throw new Error('Google certificates are unavailable.')
  const data = (await response.json()) as { keys?: GoogleKey[] }
  if (!data.keys?.length) throw new Error('Google certificates are empty.')
  const maxAge = Number(
    response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] ?? 3600,
  )
  certs = { keys: data.keys, expiresAt: Date.now() + Math.max(60, maxAge) * 1000 }
  return certs.keys
}

export type GoogleClaims = {
  sub: string
  email?: string
  name?: string
  picture?: string
}

// Checks the Google ID token: signature, issuer, audience and expiry.
export async function verifyGoogleCredential(
  credential: string,
  clientId: string,
): Promise<GoogleClaims | null> {
  try {
    const parts = credential.split('.')
    if (parts.length !== 3) return null
    const header = decodeJson(parts[0]!) as { alg?: unknown; kid?: unknown }
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') return null
    let key = (await googleKeys()).find((item) => item.kid === header.kid)
    if (!key) key = (await googleKeys(true)).find((item) => item.kid === header.kid)
    if (!key) return null
    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      key,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    )
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      decodeBytes(parts[2]!),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
    )
    if (!valid) return null
    const claims = decodeJson(parts[1]!) as Record<string, unknown>
    const now = Math.floor(Date.now() / 1000)
    if (claims.aud !== clientId) return null
    if (
      claims.iss !== 'accounts.google.com' &&
      claims.iss !== 'https://accounts.google.com'
    )
      return null
    if (typeof claims.exp !== 'number' || claims.exp <= now) return null
    if (typeof claims.sub !== 'string' || !claims.sub) return null
    if (claims.email_verified === false || claims.email_verified === 'false')
      return null
    return {
      sub: claims.sub,
      email: typeof claims.email === 'string' ? claims.email : undefined,
      name: typeof claims.name === 'string' ? claims.name : undefined,
      picture: typeof claims.picture === 'string' ? claims.picture : undefined,
    }
  } catch {
    return null
  }
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(token),
  )
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie')
  if (!header) return null
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return rest.join('=') || null
  }
  return null
}

export async function createSession(
  db: D1Database,
  user: User,
): Promise<{ token: string; maxAge: number }> {
  const token = randomToken()
  const now = Date.now()
  await db
    .prepare(
      'INSERT INTO sessions (token_hash, user_sub, email, name, picture, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    .bind(
      await hashToken(token),
      user.sub,
      user.email ?? null,
      user.name ?? null,
      user.picture ?? null,
      now,
      now + SESSION_SECONDS * 1000,
    )
    .run()
  return { token, maxAge: SESSION_SECONDS }
}

export function sessionCookie(
  request: Request,
  token: string,
  maxAge: number,
): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`
}

export function clearSessionCookie(request: Request): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
}

export async function deleteSession(
  request: Request,
  db: D1Database,
): Promise<void> {
  const token = readCookie(request, SESSION_COOKIE)
  if (token)
    await db
      .prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(await hashToken(token))
      .run()
}

export async function currentUser(
  request: Request,
  env: Env,
): Promise<User | null> {
  if (isLocalPreview(request, env))
    return { sub: 'local-preview', name: 'Preview user' }
  const token = readCookie(request, SESSION_COOKIE)
  if (!token || !env.DB) return null
  const hash = await hashToken(token)
  const row = await env.DB.prepare(
    'SELECT user_sub, email, name, picture, expires_at FROM sessions WHERE token_hash = ?',
  )
    .bind(hash)
    .first<SessionRow>()
  if (!row) return null
  if (row.expires_at <= Date.now()) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(hash)
      .run()
    return null
  }
  return {
    sub: row.user_sub,
    email: row.email ?? undefined,
    name: row.name ?? undefined,
    picture: row.picture ?? undefined,
  }
}
