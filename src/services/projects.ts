import { defaultBoardName } from '@/lib/constants';
import { createBrowserSupabaseClient } from '@/lib/supabase/browser';
import type { ProjectValues } from '@/lib/schemas';

export async function createProject(values: ProjectValues, ownerId: string) {
  const supabase = createBrowserSupabaseClient();
  const shareToken = crypto.randomUUID();

  const { data: project, error: projectError } = await supabase
    .from('projects')
    .insert({ name: values.name, owner_id: ownerId, share_token: shareToken })
    .select('*')
    .single();

  if (projectError) {
    throw projectError;
  }

  const { error: boardError } = await supabase.from('boards').insert({
    project_id: project.id,
    name: defaultBoardName
  });

  if (boardError) {
    throw boardError;
  }

  return project;
}

export async function ensureShareToken(projectId: string) {
  const supabase = createBrowserSupabaseClient();
  const token = crypto.randomUUID();

  const { data, error } = await supabase
    .from('projects')
    .update({ share_token: token })
    .eq('id', projectId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function renameProject(projectId: string, name: string) {
  const supabase = createBrowserSupabaseClient();

  const { data, error } = await supabase
    .from('projects')
    .update({ name })
    .eq('id', projectId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}