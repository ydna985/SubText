"use client";

import { PencilLine, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import type { Character, Relationship } from '@/types/db';
import { relationshipTheme } from '@/lib/constants';

interface CharacterDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  character: Character | null;
  relationships: Relationship[];
  boardCharacters: Character[];
  onEdit: (character: Character) => void;
  onDelete: (character: Character) => void;
  readOnly: boolean;
}

export function CharacterDetailsModal({
  open,
  onOpenChange,
  character,
  relationships,
  boardCharacters,
  onEdit,
  onDelete,
  readOnly
}: CharacterDetailsModalProps) {
  if (!character) {
    return null;
  }

  const linkedRelationships = relationships.filter(
    (entry) => entry.source_character_id === character.id || entry.target_character_id === character.id
  );

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={character.name} description={character.emotion || character.objective || 'Character details'}>
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[24px] border border-white/10 bg-white/4 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-white/42">Description</p>
            <p className="mt-2 text-sm leading-6 text-white/72">{character.description || 'No description yet.'}</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/4 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-white/42">Objective</p>
            <p className="mt-2 text-sm leading-6 text-white/72">{character.objective || 'Not defined.'}</p>
          </div>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-white/4 p-4">
          <p className="text-xs uppercase tracking-[0.22em] text-white/42">Linked characters</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {linkedRelationships.length ? linkedRelationships.map((relationship) => {
              const linkedId = relationship.source_character_id === character.id ? relationship.target_character_id : relationship.source_character_id;
              const linkedCharacter = boardCharacters.find((entry) => entry.id === linkedId);

              return (
                <Badge key={relationship.id} variant="subtle">
                  {linkedCharacter?.name ?? 'Unknown'} · {relationshipTheme[relationship.relationship_type].label}
                </Badge>
              );
            }) : <p className="text-sm text-white/50">No relationships yet.</p>}
          </div>
        </div>

        {!readOnly ? (
          <div className="flex items-center justify-end gap-3">
            <Button variant="secondary" onClick={() => onEdit(character)}>
              <PencilLine className="h-4 w-4" />
              Edit
            </Button>
            <Button variant="destructive" onClick={() => onDelete(character)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}