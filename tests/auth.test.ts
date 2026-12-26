import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { sniffImage } from '@/lib/images';
import { verifyPassword } from '@/lib/password';

describe('passwords', () => {
  it('accepts the right password for a hash made by the script', async () => {
    const out = execFileSync(process.execPath, ['scripts/hash-password.mjs', '--generate'], { encoding: 'utf8' });
    const password = out.match(/once\): (.+)/)![1]!.trim();
    const hash = out.match(/ADMIN_PASSWORD_HASH=(.+)/)![1]!.trim();
    expect(await verifyPassword(password, hash)).toBe(true);
    expect(await verifyPassword(`${password}x`, hash)).toBe(false);
    expect(await verifyPassword(password, 'nonsense')).toBe(false);
  });
});

describe('uploads', () => {
  it('recognises images by their bytes', () => {
    expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0]))?.ext).toBe('jpg');
    expect(sniffImage(new TextEncoder().encode('<svg onload=alert(1)>'))).toBeNull();
  });
});
