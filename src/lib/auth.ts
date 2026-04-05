// Simple password hashing simulation (in production this would be bcrypt on the server)
// For local demo, we store a hash that we can verify client-side
export function hashPassword(password: string): string {
  // Simple deterministic hash for demo - in production use bcrypt server-side
  let hash = 0;
  const saltedPass = `campusportal_salt_${password}_end`;
  for (let i = 0; i < saltedPass.length; i++) {
    const char = saltedPass.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `$demo$${Math.abs(hash).toString(36)}`;
}

export function verifyPassword(password: string, hash: string): boolean {
  if (hash.startsWith('$demo$')) {
    return hashPassword(password) === hash;
  }
  return false;
}

export function generateToken(): string {
  return crypto.randomUUID() + '-' + Date.now().toString(36);
}

export const SESSION_KEY = 'campusportal_session';
export const REMEMBER_ME_DURATION = 90 * 24 * 60 * 60 * 1000; // 90 days in ms
export const SESSION_DURATION = 8 * 60 * 60 * 1000; // 8 hours in ms

export interface SessionData {
  userId: string;
  expiresAt: number;
}

export function saveSession(userId: string, rememberMe: boolean): void {
  const expiresAt = Date.now() + (rememberMe ? REMEMBER_ME_DURATION : SESSION_DURATION);
  const sessionData: SessionData = { userId, expiresAt };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
}

export function loadSession(): string | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session: SessionData = JSON.parse(raw);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session.userId;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}
