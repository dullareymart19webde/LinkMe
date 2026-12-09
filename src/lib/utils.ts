const ALLOWED_SCHEMES = ['https:', 'http:'];

/** True when the string parses as an absolute http(s) URL. */
export function isSafeUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return ALLOWED_SCHEMES.includes(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Adds a scheme when the user typed a bare host. Returns null for anything
 * that is not a plain http(s) URL — protocol-relative and `javascript:`
 * inputs are rejected rather than passed through to an href.
 */
export function normalizeUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!ALLOWED_SCHEMES.includes(parsed.protocol)) return null;
    if (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_]{3,20}$/.test(username);
}

export function isValidGmail(email: string): boolean {
  return /^[^\s@]+@gmail\.com$/.test(email);
}

export interface PasswordRule {
  valid: boolean;
  score: number;
  checks: { label: string; met: boolean }[];
}

const PW_MIN = 8;

/**
 * The advertised rule and the enforced rule are the same: 8+ chars with
 * uppercase, lowercase, a number and a special character.
 */
export function isValidPassword(password: string): PasswordRule {
  const checks = [
    { label: '8+ characters', met: password.length >= PW_MIN },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
    { label: 'Special character', met: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.met).length;
  return { valid: checks.every((c) => c.met), score, checks };
}

/** Maps a Firebase auth error code to a message a user can act on. */
export function authErrorMessage(err: unknown, fallback = 'Something went wrong. Try again.'): string {
  const code = (err as { code?: string })?.code;
  switch (code) {
    case 'auth/email-already-in-use':
      return 'This Gmail is already registered. Log in instead.';
    case 'auth/invalid-email':
      return 'That email address is not valid.';
    case 'auth/weak-password':
      return 'Choose a stronger password — 8+ characters with mixed case, a number and a symbol.';
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Wrong email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and retry.';
    default:
      return err instanceof Error && err.message ? err.message : fallback;
  }
}