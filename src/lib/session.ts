import type { User } from '@supabase/supabase-js';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { Profile } from '@/types/db';

export async function getCurrentSession() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();

  return {
    user,
    profile: (profile as Profile | null) ?? buildFallbackProfile(user)
  };
}

function buildFallbackProfile(user: User): Profile {
  return {
    id: user.id,
    name: (user.user_metadata?.name as string | undefined) ?? 'Collaborator',
    phone: (user.user_metadata?.phone as string | undefined) ?? '',
    created_at: user.created_at
  };
}