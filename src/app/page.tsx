import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Layers3, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCurrentSession } from '@/lib/session';

export default async function HomePage() {
  const session = await getCurrentSession();

  if (session) {
    redirect('/dashboard');
  }

  return (
    <div className="flex min-h-[calc(100vh-2rem)] flex-col justify-between gap-12 rounded-[36px] border border-white/10 bg-white/5 px-6 py-8 shadow-glow backdrop-blur-xl lg:px-10 lg:py-10">
      <section className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white/65">
            <Sparkles className="h-3.5 w-3.5" />
            Subtext for actors
          </div>
          <div className="space-y-4">
            <h1 className="max-w-3xl font-[var(--font-display)] text-5xl font-semibold leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
              Map characters, relationships, and story pressure in one live visual board.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-white/68">
              Subtext is a collaborative workspace for scripts, films, and plays. Build character graphs, track emotional shifts, and work in real time with your cast or creative team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/signup">
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        </div>

        <Card className="animate-float overflow-hidden">
          <CardHeader>
            <CardDescription>Hackathon-ready collaborative canvas</CardDescription>
            <CardTitle>FigJam energy, theatrical focus</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { title: 'Projects', description: 'Create a workspace per script, rehearsal block, or production.' },
              { title: 'Boards', description: 'Split acts, beats, or scenes into their own visual sheets.' },
              { title: 'Relationships', description: 'Wire mentor, lover, rival, family, and enemy dynamics live.' }
            ].map((item) => (
              <div key={item.title} className="rounded-[24px] border border-white/10 bg-white/6 p-4">
                <p className="text-sm font-medium text-white">{item.title}</p>
                <p className="mt-1 text-sm text-white/56">{item.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { icon: Layers3, title: 'Graph-first thinking', text: 'Move from linear script notes to spatial story mapping.' },
          { icon: Users, title: 'Realtime collaboration', text: 'Multiple viewers see edits, drags, and relationships immediately.' },
          { icon: Sparkles, title: 'Polished demo experience', text: 'Glassmorphism cards, cinematic lighting, and animated interactions.' }
        ].map((item) => (
          <Card key={item.title} className="bg-white/4">
            <CardHeader>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-white">
                <item.icon className="h-5 w-5" />
              </div>
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>
    </div>
  );
}