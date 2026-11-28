// Salted SHA-256 admin authentication & session management
// Plaintext credentials are never stored in the application source or bundle.

const AUTH_SALT = 'airgocabs_v2_sec_salt_2026::';
const EXPECTED_HASH = '86532a7dabf4bc2a20ee0f0df21422d0a637ff93d509d99733320622c44abe41';

const SESSION_KEY = 'airgocabs_admin_session_v2';
const LOCKOUT_KEY = 'airgocabs_admin_lockout_v2';
const SESSION_DURATION_MS = 60 * 60 * 1000; // 60 minutes
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000; // 60 seconds

export interface AdminSession {
  token: string;
  passhash: string;
  issuedAt: number;
  expiresAt: number;
}

export interface LockoutState {
  attempts: number;
  lockedUntil: number;
}

// Pure-JS SHA-256 fallback for non-HTTPS LAN previews where crypto.subtle is unavailable
function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';

  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;

  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = true;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  let padded = ascii + '\x80';
  while ((padded.length % 64) - 56) padded += '\x00';
  for (let i = 0; i < padded.length; i++) {
    const j = padded.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);

    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash.unshift((temp1 + temp2) | 0);
      hash.pop();
      hash[4] = (hash[4] + temp1) | 0;
    }

    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function computeSaltedHash(password: string): Promise<string> {
  const payload = `${AUTH_SALT}${password}`;
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const buffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Fallback(payload);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function getLockoutState(): LockoutState {
  try {
    const raw = localStorage.getItem(LOCKOUT_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as LockoutState;
    if (parsed.lockedUntil && Date.now() > parsed.lockedUntil) {
      localStorage.removeItem(LOCKOUT_KEY);
      return { attempts: 0, lockedUntil: 0 };
    }
    return parsed;
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
}

export function getRemainingLockoutSeconds(): number {
  const state = getLockoutState();
  if (!state.lockedUntil || state.lockedUntil <= Date.now()) return 0;
  return Math.ceil((state.lockedUntil - Date.now()) / 1000);
}

export async function verifyAdminPassword(
  password: string
): Promise<{ ok: boolean; error?: string; remainingAttempts?: number; lockedSeconds?: number }> {
  const lockSec = getRemainingLockoutSeconds();
  if (lockSec > 0) {
    return {
      ok: false,
      error: `Too many failed attempts. Console locked for ${lockSec}s.`,
      lockedSeconds: lockSec,
    };
  }

  const hash = await computeSaltedHash(password.trim());
  if (constantTimeEqual(hash, EXPECTED_HASH)) {
    localStorage.removeItem(LOCKOUT_KEY);
    createAdminSession(hash);
    return { ok: true };
  }

  const prev = getLockoutState();
  const nextAttempts = prev.attempts + 1;
  if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ attempts: nextAttempts, lockedUntil }));
    return {
      ok: false,
      error: `Security lockout triggered after ${MAX_FAILED_ATTEMPTS} invalid attempts. Wait 60s.`,
      lockedSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
      remainingAttempts: 0,
    };
  }

  localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ attempts: nextAttempts, lockedUntil: 0 }));
  const remaining = MAX_FAILED_ATTEMPTS - nextAttempts;
  return {
    ok: false,
    error: `Invalid access credentials. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before lockout.`,
    remainingAttempts: remaining,
  };
}

function generateSessionToken(): string {
  const bytes = new Uint8Array(24);
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function createAdminSession(passhash: string = EXPECTED_HASH): AdminSession {
  const now = Date.now();
  const session: AdminSession = {
    token: generateSessionToken(),
    passhash,
    issuedAt: now,
    expiresAt: now + SESSION_DURATION_MS,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getAdminPasshash(): string | null {
  const session = getActiveAdminSession();
  return session?.passhash || null;
}

export function getActiveAdminSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    if (!session.token || !session.expiresAt || Date.now() > session.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function refreshAdminSession(): AdminSession | null {
  const current = getActiveAdminSession();
  if (!current) return null;
  const refreshed: AdminSession = {
    ...current,
    expiresAt: Date.now() + SESSION_DURATION_MS,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(refreshed));
  return refreshed;
}

export function clearAdminSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem('airgo_admin_auth');
}
