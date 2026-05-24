import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus, LogOut, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CreateProjectDialog } from '@/components/dashboard/create-project-dialog';
import { ProjectCard } from '@/components/dashboard/project-card';
import { EmptyState } from '@/components/shared/empty-state';
import { getCurrentSession } from '@/lib/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect('/login');
  }

  const supabase = await createServerSupabaseClient();

  const [ownedProjectsResult, sharedMembershipsResult, boardsResult] = await Promise.all([
    supabase.from('projects').select('*').eq('owner_id', session.user.id).order('created_at', { ascending: false }),
    supabase.from('project_members').select('project_id').eq('user_id', session.user.id),
    supabase.from('boards').select('id, project_id')
  ]);

  const ownedProjects = ownedProjectsResult.data ?? [];
  const sharedProjectIds = Array.from(new Set((sharedMembershipsResult.data ?? []).map((member) => member.project_id)));
  const sharedProjectsResult = sharedProjectIds.length
    ? await supabase.from('projects').select('*').in('id', sharedProjectIds).order('created_at', { ascending: false })
    : { data: [] };
  const sharedProjects = (sharedProjectsResult.data ?? []).filter((project) => project.owner_id !== session.user.id);
  const boardCounts = (boardsResult.data ?? []).reduce<Record<string, number>>((counts, board) => {
    counts[board.project_id] = (counts[board.project_id] ?? 0) + 1;
    return counts;
  }, {});

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-[32px] border border-white/10 bg-white/6 p-6 shadow-glow backdrop-blur-xl lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <Badge variant="subtle">Welcome, {session.profile.name}</Badge>
          <div className="space-y-2">
            <h1 className="font-[var(--font-display)] text-4xl font-semibold tracking-tight text-white">Your projects</h1>
            <p className="max-w-2xl text-white/58">Create a project for each script or production and keep the story board alive in real time.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <CreateProjectDialog ownerId={session.user.id} />
          <Button asChild variant="secondary">
            <Link href="/logout">
              <LogOut className="h-4 w-4" />
              Logout
            </Link>
          </Button>
        </div>
      </header>

      {ownedProjects.length ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-white/45">Owned projects</h2>
            <Badge variant="subtle">{ownedProjects.length}</Badge>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ownedProjects.map((project) => (
              <ProjectCard key={project.id} project={project} boardCount={boardCounts[project.id] ?? 0} />
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-white/45">Shared with you</h2>
          <Badge variant="subtle">{sharedProjects.length}</Badge>
        </div>
        {sharedProjects.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sharedProjects.map((project) => (
              <ProjectCard key={project.id} project={project} boardCount={boardCounts[project.id] ?? 0} />
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-white/10 bg-white/5 px-5 py-8 text-sm text-white/55">
            No one has shared a project with you yet. Once you’re added to a project, it will show up here.
          </div>
        )}
      </div>

      {!ownedProjects.length && !sharedProjects.length ? (
        <EmptyState
          title="No projects yet"
          description="Create your first project and Subtext will automatically add the In Short board so you can start mapping characters right away."
          actionLabel="New project"
          actionContent={<CreateProjectDialog ownerId={session.user.id} />}
        />
      ) : null}
    </div>
  );
}