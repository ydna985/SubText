import { Skeleton } from '@/components/ui/skeleton';

export function LoadingState() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="rounded-[28px] border border-white/10 bg-white/6 p-6">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-4 h-7 w-3/4" />
          <Skeleton className="mt-6 h-28 w-full" />
        </div>
      ))}
    </div>
  );
}