import { createBrowserSupabaseClient } from '@/lib/supabase/browser';
import { phoneToEmail } from '@/lib/phone';
import type { LoginValues, SignupValues } from '@/lib/schemas';

export async function signUpWithPhone(values: SignupValues) {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(values)
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? 'Failed to register account');
  }

  const supabase = createBrowserSupabaseClient();
  const email = phoneToEmail(values.phone);

  return supabase.auth.signInWithPassword({
    email,
    password: values.password
  });
}

export async function signInWithPhone(values: LoginValues) {
  const supabase = createBrowserSupabaseClient();

  return supabase.auth.signInWithPassword({
    email: phoneToEmail(values.phone),
    password: values.password
  });
}

export async function signOutUser() {
  const supabase = createBrowserSupabaseClient();

  return supabase.auth.signOut();
}