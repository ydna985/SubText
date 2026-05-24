import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionContent?: ReactNode;
}

export function EmptyState({ title, description, actionLabel, actionContent }: EmptyStateProps) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-[32px] border border-dashed border-white/12 bg-white/4 px-6 py-12 text-center">
      <h3 className="text-xl font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-white/55">{description}</p>
      {actionLabel && actionContent ? (
        <div className="mt-6">
          {actionContent}
        </div>
      ) : null}
    </div>
  );
}