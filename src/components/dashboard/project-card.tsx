"use client";

import { ArrowUpRight, CalendarDays, Share2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Project } from '@/types/db';

interface ProjectCardProps {
  project: Project;
  boardCount: number;
}

const projectDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
});

export function ProjectCard({ project, boardCount }: ProjectCardProps) {
  const shareUrl = `/share/${project.share_token ?? project.id}`;
  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${shareUrl}`);
      toast.success('Share link copied');
    } catch {
      window.location.href = shareUrl;
    }
  }, [shareUrl]);

  return (
    <Card className="group overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardDescription>Project</CardDescription>
            <CardTitle>{project.name}</CardTitle>
          </div>
          <Badge variant="subtle">{boardCount} boards</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center gap-2 text-sm text-white/55">
          <CalendarDays className="h-4 w-4" />
          <span>{projectDateFormatter.format(new Date(project.created_at))}</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="sm">
            <Link href={`/projects/${project.id}`}>
              Open
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="sm" variant="secondary" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}