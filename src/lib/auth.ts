import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { withDb } from './db';
import { sha256, verifyPassword } from './password';

const COOKIE = 'salon_admin';
const SESSION_HOURS = 12;
const MAX_ATTEMPTS = 5;
const WINDOW = '15 minutes';

export type LoginResult = 'ok' | 'invalid' | 'locked' | 'unconfigured';

export async function login(email: string, password: string): Promise<LoginResult> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminHash = process.env.ADMIN_PASSWORD_HASH;
  if (!adminEmail || !adminHash) return 'unconfigured';

  const ip = (await headers()).get('cf-connecting-ip') ?? 'local';
  const locked = await withDb(async (db) => {
    await db.query(`DELETE FROM login_attempts WHERE at < now() - interval '${WINDOW}'`);
    const { rows } = await db.query('SELECT count(*)::int AS n FROM login_attempts WHERE ip = $1', [ip]);
    if (rows[0].n >= MAX_ATTEMPTS) return true;
    await db.query('INSERT INTO login_attempts (ip) VALUES ($1)', [ip]);
    return false;
  });
  if (locked) return 'locked';

  // Always run the slow check, so a wrong email takes as long as a wrong password.
  const passwordOk = await verifyPassword(password, adminHash);
  if (!passwordOk || email.trim().toLowerCase() !== adminEmail) return 'invalid';

  const token = crypto.randomUUID() + crypto.randomUUID();
  const tokenHash = await sha256(token);
  await withDb(async (db) => {
    await db.query('DELETE FROM login_attempts WHERE ip = $1', [ip]);
    await db.query('DELETE FROM admin_sessions WHERE expires_at < now()');
    await db.query(
      `INSERT INTO admin_sessions (token_hash, expires_at) VALUES ($1, now() + interval '${SESSION_HOURS} hours')`,
      [tokenHash],
    );
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
  return 'ok';
}

export async function logout(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const tokenHash = await sha256(token);
    await withDb((db) => db.query('DELETE FROM admin_sessions WHERE token_hash = $1', [tokenHash]));
  }
  jar.delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const tokenHash = await sha256(token);
  return withDb(async (db) => {
    const { rows } = await db.query('SELECT 1 FROM admin_sessions WHERE token_hash = $1 AND expires_at > now()', [
      tokenHash,
    ]);
    return rows.length > 0;
  });
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect('/admin/login');
}
