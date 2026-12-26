// Usage: npm run admin:hash            (asks for the password, hidden)
//        npm run admin:hash -- --generate   (makes a strong one and prints it once)
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

const ITERATIONS = 100_000; // the most Cloudflare Workers allows for PBKDF2

async function ask() {
  let muted = false;
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!muted) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  const answer = new Promise((resolve) => rl.question('Admin password (12+ characters): ', resolve));
  muted = true;
  const value = await answer;
  rl.close();
  process.stdout.write('\n');
  return value;
}

const generate = process.argv.includes('--generate');
const password = generate ? randomBytes(15).toString('base64url') : await ask();
if (password.length < 12) {
  console.error('Use at least 12 characters.');
  process.exit(1);
}
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');
if (generate) console.log(`Password (shown once): ${password}`);
// Colons, not dollar signs: env files expand "$".
console.log(`ADMIN_PASSWORD_HASH=pbkdf2:${ITERATIONS}:${salt.toString('base64url')}:${hash.toString('base64url')}`);
