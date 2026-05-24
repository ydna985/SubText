import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import type { ProjectBundle } from '@/types/db';

export async function loadSharedProjectBundle(token: string): Promise<ProjectBundle | null> {
  const supabase = createAdminSupabaseClient();

  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('share_token', token)
    .maybeSingle();

  if (!project) {
    return null;
  }

  const [boardsResult, profilesResult] = await Promise.all([
    supabase.from('boards').select('*').eq('project_id', project.id).order('created_at', { ascending: true }),
    supabase.from('profiles').select('*').eq('id', project.owner_id).maybeSingle()
  ]);

  const boards = boardsResult.data ?? [];
  const boardIds = boards.map((board) => board.id);

  const [charactersQuery, relationshipsQuery] = await Promise.all([
    boardIds.length
      ? supabase.from('characters').select('*').in('board_id', boardIds).order('created_at', { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    boardIds.length
      ? supabase.from('relationships').select('*').in('board_id', boardIds).order('created_at', { ascending: true })
      : Promise.resolve({ data: [], error: null })
  ]);

  return {
    project,
    boards,
    characters: charactersQuery.data ?? [],
    relationships: relationshipsQuery.data ?? [],
    profiles: profilesResult.data ? [profilesResult.data] : []
  };
}