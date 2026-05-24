import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProjectWorkspace } from '@/components/project/project-workspace';
import { loadSharedProjectBundle } from '@/services/shared';

interface SharePageProps {
  params: Promise<{ token: string }>;
}

export default async function SharePage({ params }: SharePageProps) {
  const { token } = await params;
  const bundle = await loadSharedProjectBundle(token);

  if (!bundle) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 rounded-[30px] border border-white/10 bg-white/6 px-6 py-4 shadow-glow backdrop-blur-xl">
        <div>
          <Badge variant="subtle">Shared view</Badge>
          <h1 className="mt-2 font-[var(--font-display)] text-3xl font-semibold tracking-tight text-white">{bundle.project.name}</h1>
        </div>
        <Button asChild variant="secondary">
          <a href="/login">Log in to collaborate</a>
        </Button>
      </div>
      <ProjectWorkspace initialBundle={bundle} currentUser={null} readOnly />
    </div>
  );
}