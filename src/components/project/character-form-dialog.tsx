"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { characterSchema, type CharacterValues } from '@/lib/schemas';
import { relationshipTypes } from '@/lib/constants';
import type { Character } from '@/types/db';

type CharacterFormValues = CharacterValues;

interface CharacterFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  boardCharacters: Character[];
  mode: 'create' | 'edit';
  character?: Character | null;
  onSubmit: (values: CharacterValues) => Promise<void>;
}

export function CharacterFormDialog({
  open,
  onOpenChange,
  title,
  description,
  boardCharacters,
  mode,
  character,
  onSubmit
}: CharacterFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, setError, watch, formState: { errors } } = useForm<CharacterFormValues>({
    resolver: zodResolver(characterSchema) as unknown as Resolver<CharacterFormValues>,
    defaultValues: {
      name: character?.name ?? '',
      description: character?.description ?? '',
      objective: character?.objective ?? '',
      emotion: character?.emotion ?? '',
      relationshipType: 'friend',
      linkedCharacterIds: []
    }
  });

  useEffect(() => {
    reset({
      name: character?.name ?? '',
      description: character?.description ?? '',
      objective: character?.objective ?? '',
      emotion: character?.emotion ?? '',
      relationshipType: 'friend',
      linkedCharacterIds: []
    });
  }, [character, open, reset]);

  const candidateCharacters = useMemo(() => boardCharacters.filter((entry) => entry.id !== character?.id), [boardCharacters, character?.id]);
  const linkedIds = watch('linkedCharacterIds');

  const submit = handleSubmit(async (values: CharacterFormValues) => {
    const normalizedName = values.name.trim().toLowerCase();
    const isDuplicate = boardCharacters.some(
      (entry) => entry.name.trim().toLowerCase() === normalizedName && entry.id !== character?.id
    );

    if (isDuplicate) {
      setError('name', { type: 'validate', message: 'Character name must be unique inside the board' });
      return;
    }

    setLoading(true);

    try {
      await onSubmit(values);
      reset();
      onOpenChange(false);
      toast.success(mode === 'create' ? 'Character added' : 'Character updated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save character');
    } finally {
      setLoading(false);
    }
  });

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} description={description}>
      <form className="space-y-5" onSubmit={submit}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="character-name">Character name</Label>
            <Input id="character-name" placeholder="Lady Capulet" {...register('name')} />
            {errors.name ? <p className="text-sm text-red-300">{errors.name.message}</p> : null}
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="character-description">Description</Label>
            <Textarea id="character-description" placeholder="A measured political operator..." {...register('description')} />
            {errors.description ? <p className="text-sm text-red-300">{errors.description.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="character-objective">Objective</Label>
            <Input id="character-objective" placeholder="Keep the peace" {...register('objective')} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="character-emotion">Emotion</Label>
            <Input id="character-emotion" placeholder="Anxious" {...register('emotion')} />
          </div>
        </div>

        {mode === 'create' ? (
          <div className="space-y-4 rounded-[24px] border border-white/10 bg-white/4 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Relationship connections</h3>
                <p className="text-xs text-white/48">Pick any existing characters to connect from the new node.</p>
              </div>
              <select
                className="rounded-full border border-white/10 bg-white/8 px-3 py-2 text-xs text-white outline-none"
                {...register('relationshipType')}
              >
                {relationshipTypes.map((relationshipType) => (
                  <option key={relationshipType} value={relationshipType}>
                    {relationshipType}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid max-h-52 gap-2 overflow-y-auto pr-1 md:grid-cols-2">
              {candidateCharacters.length ? candidateCharacters.map((entry) => (
                <label key={entry.id} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/5 px-3 py-3 text-sm text-white/80">
                  <input
                    type="checkbox"
                    value={entry.id}
                    className="h-4 w-4 rounded border-white/20 bg-transparent accent-white"
                    {...register('linkedCharacterIds')}
                  />
                  <span>{entry.name}</span>
                </label>
              )) : <p className="text-sm text-white/45">Add a few characters first, then wire them together.</p>}
            </div>

            {linkedIds?.length ? <p className="text-xs text-white/45">{linkedIds.length} connection{linkedIds.length === 1 ? '' : 's'} selected</p> : null}
          </div>
        ) : null}

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save character
          </Button>
        </div>
      </form>
    </Modal>
  );
}