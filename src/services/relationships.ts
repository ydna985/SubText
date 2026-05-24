import { createBrowserSupabaseClient } from '@/lib/supabase/browser';
import type { RelationshipValues } from '@/lib/schemas';

export async function createRelationship(boardId: string, values: RelationshipValues) {
  const supabase = createBrowserSupabaseClient();

  const { data, error } = await supabase
    .from('relationships')
    .insert({
      board_id: boardId,
      source_character_id: values.sourceCharacterId,
      target_character_id: values.targetCharacterId,
      relationship_type: values.relationshipType
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateRelationship(relationshipId: string, relationshipType: RelationshipValues['relationshipType']) {
  const supabase = createBrowserSupabaseClient();

  const { data, error } = await supabase
    .from('relationships')
    .update({ relationship_type: relationshipType })
    .eq('id', relationshipId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteRelationship(relationshipId: string) {
  const supabase = createBrowserSupabaseClient();

  const { error } = await supabase.from('relationships').delete().eq('id', relationshipId);

  if (error) {
    throw error;
  }
}