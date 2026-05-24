import { cn } from '@/lib/utils';

export function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <div className={cn('flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/10 text-xs font-semibold uppercase tracking-[0.2em] text-white', className)}>
      {initials}
    </div>
  );
}