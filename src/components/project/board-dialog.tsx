"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { boardSchema, type BoardValues } from '@/lib/schemas';
import { createBoard, renameBoard } from '@/services/boards';
import type { Board } from '@/types/db';

interface BoardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  board?: Board | null;
  onSaved: (board: Board) => void;
}

export function BoardDialog({ open, onOpenChange, projectId, board, onSaved }: BoardDialogProps) {
  const [loading, setLoading] = useState(false);
  const isEditing = Boolean(board);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<BoardValues>({
    resolver: zodResolver(boardSchema),
    defaultValues: { name: board?.name ?? '' }
  });

  useEffect(() => {
    reset({ name: board?.name ?? '' });
  }, [board, reset, open]);

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);

    try {
      let savedBoard: Board | null = null;
      if (isEditing && board) {
        savedBoard = await renameBoard(board.id, values.name);
        toast.success('Board renamed');
      } else {
        savedBoard = await createBoard(projectId, values.name);
        toast.success('Board created');
      }

      if (savedBoard) {
        onSaved(savedBoard);
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save board');
    } finally {
      setLoading(false);
    }
  });

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? 'Rename board' : 'Create board'}
      description={isEditing ? 'Give this section a clearer story beat.' : 'Add a new beat to the project.'}
    >
      <form className="space-y-5" onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="board-name">Board name</Label>
          <Input id="board-name" placeholder="Act 2" {...register('name')} />
          {errors.name ? <p className="text-sm text-red-300">{errors.name.message}</p> : null}
        </div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}