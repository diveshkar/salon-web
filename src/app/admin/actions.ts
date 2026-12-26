'use server';

import { redirect } from 'next/navigation';
import { login, logout, requireAdmin } from '@/lib/auth';
import { ConflictError, discardDraft, publishDraft, saveDraft } from '@/lib/content';
import { contentSchema } from '@/lib/schema';

export async function loginAction(_previous: string, form: FormData): Promise<string> {
  const result = await login(String(form.get('email') ?? ''), String(form.get('password') ?? ''));
  if (result === 'ok') redirect('/admin');
  return {
    invalid: 'That email and password do not match.',
    locked: 'Too many attempts. Wait 15 minutes and try again.',
    unconfigured: 'Admin sign-in is not set up yet. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH.',
  }[result];
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect('/admin/login');
}

export interface SaveResult {
  ok: boolean;
  version: number;
  message: string;
  errors: { path: (string | number)[]; message: string }[];
}

const CONFLICT = 'The draft was changed in another tab or device. Reload this page before saving.';

export async function saveAction(content: unknown, version: number, publish: boolean): Promise<SaveResult> {
  await requireAdmin();
  const parsed = contentSchema.safeParse(content);
  if (!parsed.success) {
    return {
      ok: false,
      version,
      message: 'Not saved. Fix the fields listed below.',
      errors: parsed.error.issues.map((i) => ({ path: i.path as (string | number)[], message: i.message })),
    };
  }
  let saved = version;
  try {
    saved = await saveDraft(parsed.data, Number(version));
    if (publish) await publishDraft(saved);
  } catch (error) {
    if (error instanceof ConflictError) return { ok: false, version: saved, message: CONFLICT, errors: [] };
    console.error(error);
    return { ok: false, version: saved, message: 'The database could not be reached. Your changes are still here, try again.', errors: [] };
  }
  return { ok: true, version: saved, message: publish ? 'Published. The site is updated.' : 'Draft saved. The public site is unchanged.', errors: [] };
}

export async function discardAction(): Promise<void> {
  await requireAdmin();
  await discardDraft();
}
