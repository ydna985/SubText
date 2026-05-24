import { createBrowserSupabaseClient } from '@/lib/supabase/browser';

export async function createBoard(projectId: string, name: string) {
  const supabase = createBrowserSupabaseClient();

  const { data, error } = await supabase
    .from('boards')
    .insert({ project_id: projectId, name })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function renameBoard(boardId: string, name: string) {
  const supabase = createBrowserSupabaseClient();

  const { data, error } = await supabase
    .from('boards')
    .update({ name })
    .eq('id', boardId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteBoard(boardId: string) {
  const supabase = createBrowserSupabaseClient();

  const { error } = await supabase.from('boards').delete().eq('id', boardId);

  if (error) {
    throw error;
  }
}