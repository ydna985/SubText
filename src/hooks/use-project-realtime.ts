import { useEffect, useMemo, useState } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase/browser';
import type { PresenceMember } from '@/types/db';

interface UseProjectRealtimeOptions {
  projectId: string;
  boardId: string;
  activeUser: PresenceMember | null;
  onRefresh: () => void;
}

export function useProjectRealtime({ projectId, boardId, activeUser, onRefresh }: UseProjectRealtimeOptions) {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);
  const [presence, setPresence] = useState<PresenceMember[]>([]);

  // Presence channel: persistent per-project, not tied to board changes
  useEffect(() => {
    const presenceChannel = supabase.channel(`project:${projectId}:presence`, {
      config: { presence: { key: activeUser?.user_id ?? 'guest' } }
    });

    let lastIds: string[] = [];
    presenceChannel.on('presence', { event: 'sync' }, () => {
      const state = presenceChannel.presenceState<PresenceMember>();
      const all = Object.values(state).flat();
      const map = new Map<string, PresenceMember>();
      all.forEach((member) => {
        if (member && member.user_id) map.set(member.user_id, { ...member, online: true });
      });
      const values = Array.from(map.values());
      const ids = values.map((v) => v.user_id).sort();
      const same = ids.length === lastIds.length && ids.every((id, i) => id === lastIds[i]);
      if (!same) {
        lastIds = ids;
        setPresence(values);
      }
    });

    presenceChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED' && activeUser) {
        // track a minimal, stable presence payload
        // eslint-disable-next-line no-console
        console.debug('Tracking presence for', activeUser.user_id);
        try {
          await presenceChannel.track({ user_id: activeUser.user_id, name: activeUser.name, phone: activeUser.phone, current_board_id: activeUser.current_board_id });
        } catch (err) {
          // ignore tracking errors in client
        }
      }
    });

    return () => {
      void supabase.removeChannel(presenceChannel);
    };
  }, [projectId, activeUser, supabase]);

  // Changes channel: subscribes to DB events and is aware of the active board
  useEffect(() => {
    const changesChannel = supabase.channel(`project:${projectId}:changes`);
    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    let syncTimer: ReturnType<typeof setInterval> | null = null;
    const scheduleRefresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        refreshTimer = null;
        try {
          onRefresh();
        } catch (_) {
          // swallow
        }
      }, 150);
    };

    changesChannel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'boards', filter: `project_id=eq.${projectId}` }, () => scheduleRefresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'characters', filter: `board_id=eq.${boardId}` }, () => scheduleRefresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'relationships', filter: `board_id=eq.${boardId}` }, () => scheduleRefresh())
      .subscribe();

    // Fallback sync in case a realtime event is missed for another user's board creation.
    syncTimer = setInterval(() => {
      scheduleRefresh();
    }, 4000);

    return () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      if (syncTimer) clearInterval(syncTimer);
      void supabase.removeChannel(changesChannel);
    };
  }, [projectId, boardId, onRefresh, supabase]);

  return { presence };
}
