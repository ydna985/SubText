"use client";

import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { cn } from '@/lib/utils';
import type { Character } from '@/types/db';

export interface CharacterNodeData {
  character: Character;
  readOnly: boolean;
  onOpen: (character: Character) => void;
}

export function CharacterNodeComponent({ data, selected }: NodeProps<CharacterNodeData>) {
  const colorClass = selected ? 'border-white/30 shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_18px_48px_rgba(0,0,0,0.45)]' : 'border-white/12';

  return (
    <button
      type="button"
      onClick={() => data.onOpen(data.character)}
      className={cn(
        'group relative w-[230px] rounded-[24px] border bg-[#0f111c]/95 px-4 py-4 text-left text-white backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-white/22',
        colorClass,
        data.readOnly ? 'cursor-default' : 'cursor-pointer'
      )}
    >
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-0 !bg-white/65" />
      <Handle type="source" position={Position.Right} className="!h-3 !w-3 !border-0 !bg-white/65" />
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/45">Character</span>
        <span className="rounded-full border border-white/10 bg-white/8 px-2 py-1 text-[10px] uppercase tracking-[0.24em] text-white/60">
          {data.character.emotion || 'Unscored'}
        </span>
      </div>
      <h3 className="text-lg font-semibold tracking-tight text-white">{data.character.name}</h3>
      {data.character.description ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-white/58">{data.character.description}</p> : null}
      <div className="mt-4 h-px w-full bg-gradient-to-r from-white/0 via-white/16 to-white/0" />
      <p className="mt-3 text-xs uppercase tracking-[0.22em] text-white/38">Drag to reposition</p>
    </button>
  );
}

export const CharacterNode = memo(CharacterNodeComponent);