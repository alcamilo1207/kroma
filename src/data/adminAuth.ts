export interface UserSession {
  email: string;
  role: 'admin' | 'customer';
  loggedInAt: string;
}

/** Backwards-compatible alias */
export type AdminSession = UserSession;

const SESSION_KEY = 'kroma_user_session_v2';
const PASSWORD_KEY = 'kroma_admin_password_v1';

export const DEFAULT_ADMIN_EMAIL = 'admin@kroma.co';
export const DEFAULT_ADMIN_PASSWORD = 'kroma2026';

export function getStoredAdminPassword(): string {
  try {
    return localStorage.getItem(PASSWORD_KEY) || DEFAULT_ADMIN_PASSWORD;
  } catch {
    return DEFAULT_ADMIN_PASSWORD;
  }
}

export function isAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === DEFAULT_ADMIN_EMAIL;
}

export function authenticateUser(
  email: string,
  password: string
): { session?: UserSession; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { error: 'Ingresa un correo electrónico válido.' };
  }
  if (!password || password.length < 4) {
    return { error: 'Ingresa una contraseña de al menos 4 caracteres.' };
  }

  if (normalizedEmail === DEFAULT_ADMIN_EMAIL) {
    const expectedPassword = getStoredAdminPassword();
    if (password !== expectedPassword) {
      return { error: 'Contraseña incorrecta. Verifica tus credenciales.' };
    }
    const session: UserSession = {
      email: DEFAULT_ADMIN_EMAIL,
      role: 'admin',
      loggedInAt: new Date().toISOString(),
    };
    saveUserSession(session);
    return { session };
  }

  // Standard customer sign-in (no admin privileges)
  const session: UserSession = {
    email: normalizedEmail,
    role: 'customer',
    loggedInAt: new Date().toISOString(),
  };
  saveUserSession(session);
  return { session };
}

function saveUserSession(session: UserSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function loadUserSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserSession;
    return parsed?.email && parsed?.role ? parsed : null;
  } catch {
    return null;
  }
}

export function clearUserSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}
