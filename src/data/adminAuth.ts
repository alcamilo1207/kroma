import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export interface UserSession {
  id: string;
  email: string;
  role: 'admin' | 'customer';
}

export type AdminSession = UserSession;

function mapSupabaseUser(user: User | null): UserSession | null {
  if (!user || !user.email) return null;
  // IMPORTANT: Always read role from immutable app_metadata, NEVER user_metadata
  const appRole = user.app_metadata?.role;
  return {
    id: user.id,
    email: user.email,
    role: appRole === 'admin' ? 'admin' : 'customer',
  };
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<{ session?: UserSession; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { error: 'Ingresa un correo electrónico válido.' };
  }
  if (!password || password.length < 6) {
    return { error: 'Ingresa una contraseña válida.' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error) {
    return { error: 'Correo o contraseña incorrectos.' };
  }

  const session = mapSupabaseUser(data.user);
  if (!session) {
    return { error: 'No se pudo obtener la sesión del usuario.' };
  }

  return { session };
}

export async function signUpCustomer(
  email: string,
  password: string
): Promise<{ session?: UserSession; needsConfirmation?: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { error: 'Ingresa un correo electrónico válido.' };
  }
  if (!password || password.length < 6) {
    return { error: 'La contraseña debe tener al menos 6 caracteres.' };
  }

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
  });

  if (error) {
    return { error: error.message || 'No se pudo crear la cuenta.' };
  }

  const session = mapSupabaseUser(data.user);
  if (session && data.session) {
    return { session };
  }
  return { needsConfirmation: true };
}

export async function loadCurrentUserSession(): Promise<UserSession | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return mapSupabaseUser(data.user);
}

export function subscribeAuthChanges(
  callback: (session: UserSession | null) => void
): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, authSession) => {
    callback(mapSupabaseUser(authSession?.user ?? null));
  });
  return () => subscription.unsubscribe();
}

export async function signOutUser(): Promise<void> {
  await supabase.auth.signOut();
}
