"use client";

import { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { relationshipTheme, relationshipTypes } from '@/lib/constants';

interface RelationshipDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceName?: string;
  targetName?: string;
  onSubmit: (relationshipType: (typeof relationshipTypes)[number]) => Promise<void>;
}

export function RelationshipDialog({ open, onOpenChange, sourceName, targetName, onSubmit }: RelationshipDialogProps) {
  const [relationshipType, setRelationshipType] = useState<(typeof relationshipTypes)[number]>('friend');
  const [loading, setLoading] = useState(false);

  const optionMeta = useMemo(
    () => relationshipTypes.map((type) => ({ type, ...relationshipTheme[type] })),
    []
  );

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Connect characters" description={`Link ${sourceName ?? 'one character'} to ${targetName ?? 'another'} with a relationship tone.`}>
      <div className="space-y-5">
        <div className="grid gap-3 md:grid-cols-2">
          {optionMeta.map((option) => (
            <button
              key={option.type}
              type="button"
              onClick={() => setRelationshipType(option.type)}
              className={`rounded-[22px] border p-4 text-left transition ${relationshipType === option.type ? 'border-white/30 bg-white/10' : 'border-white/10 bg-white/5 hover:bg-white/8'}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium text-white">{option.label}</span>
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: option.color, boxShadow: `0 0 0 6px ${option.glow}` }} />
              </div>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/42">{option.type}</p>
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                await onSubmit(relationshipType);
                onOpenChange(false);
              } finally {
                setLoading(false);
              }
            }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Create edge
          </Button>
        </div>
      </div>
    </Modal>
  );
}