"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { projectSchema, type ProjectValues } from '@/lib/schemas';
import { createProject } from '@/services/projects';

interface CreateProjectDialogProps {
  ownerId: string;
}

export function CreateProjectDialog({ ownerId }: CreateProjectDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProjectValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: { name: '' }
  });

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);

    try {
      const project = await createProject(values, ownerId);
      toast.success('Project created');
      setOpen(false);
      reset();
      router.push(`/projects/${project.id}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create project');
    } finally {
      setLoading(false);
    }
  });

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        New project
      </Button>
      <Modal open={open} onOpenChange={setOpen} title="Create project" description="Subtext will add the default In Short board for you.">
        <form className="space-y-5" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="project-name">Project name</Label>
            <Input id="project-name" placeholder="Romeo & Juliet rehearsal" {...register('name')} />
            {errors.name ? <p className="text-sm text-red-300">{errors.name.message}</p> : null}
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}