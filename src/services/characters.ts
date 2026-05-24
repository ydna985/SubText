import { createBrowserSupabaseClient } from '@/lib/supabase/browser';
import type { CharacterValues, CharacterUpdateValues, PositionValues } from '@/lib/schemas';

export async function createCharacter(boardId: string, values: CharacterValues) {
  const supabase = createBrowserSupabaseClient();

  const { data: existing } = await supabase
    .from('characters')
    .select('id')
    .eq('board_id', boardId)
    .ilike('name', values.name)
    .maybeSingle();

  if (existing) {
    throw new Error('Character name must be unique inside a board');
  }

  const { data, error } = await supabase
    .from('characters')
    .insert({
      board_id: boardId,
      name: values.name,
      description: values.description || null,
      objective: values.objective || null,
      emotion: values.emotion || null,
      x_position: 160,
      y_position: 120
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateCharacter(values: CharacterUpdateValues) {
  const supabase = createBrowserSupabaseClient();

  const { data, error } = await supabase
    .from('characters')
    .update({
      name: values.name,
      description: values.description || null,
      objective: values.objective || null,
      emotion: values.emotion || null
    })
    .eq('id', values.id)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function moveCharacter(values: PositionValues) {
  const supabase = createBrowserSupabaseClient();

  const { data, error } = await supabase
    .from('characters')
    .update({ x_position: values.x, y_position: values.y })
    .eq('id', values.id)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteCharacter(characterId: string) {
  const supabase = createBrowserSupabaseClient();

  const { error } = await supabase.from('characters').delete().eq('id', characterId);

  if (error) {
    throw error;
  }
}