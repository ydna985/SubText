import { redirect } from 'next/navigation';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProjectWorkspace } from '@/components/project/project-workspace';
import { getCurrentSession } from '@/lib/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

interface ProjectPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect('/login');
  }

  const { projectId } = await params;
  const supabase = await createServerSupabaseClient();

  const projectResult = await supabase.from('projects').select('*').eq('id', projectId).single();

  if (!projectResult.data) {
    notFound();
  }

  const boardsResult = await supabase.from('boards').select('*').eq('project_id', projectId).order('created_at', { ascending: true });
  const boards = boardsResult.data ?? [];
  const boardIds = boards.map((board) => board.id);

  const [characterQuery, relationshipQuery] = boardIds.length
    ? await Promise.all([
        supabase.from('characters').select('*').in('board_id', boardIds).order('created_at', { ascending: true }),
        supabase.from('relationships').select('*').in('board_id', boardIds).order('created_at', { ascending: true })
      ])
    : [{ data: [], error: null }, { data: [], error: null }];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 rounded-[30px] border border-white/10 bg-white/6 px-6 py-4 shadow-glow backdrop-blur-xl">
        <div>
          <Badge variant="subtle">Project workspace</Badge>
          <h1 className="mt-2 font-[var(--font-display)] text-3xl font-semibold tracking-tight text-white">{projectResult.data.name}</h1>
        </div>
        <Button asChild variant="secondary">
          <a href="/dashboard">Back to dashboard</a>
        </Button>
      </div>
      <ProjectWorkspace
        initialBundle={{
          project: projectResult.data,
          boards,
          characters: characterQuery.data ?? [],
          relationships: relationshipQuery.data ?? []
        }}
        currentUser={session.profile ? {
          user_id: session.profile.id,
          name: session.profile.name,
          phone: session.profile.phone,
          online: true
        } : null}
      />
    </div>
  );
}