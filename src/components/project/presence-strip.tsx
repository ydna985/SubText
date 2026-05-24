import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { phoneToInitials } from '@/lib/phone';
import type { PresenceMember } from '@/types/db';

interface PresenceStripProps {
  members: PresenceMember[];
}

export function PresenceStrip({ members }: PresenceStripProps) {
  if (!members.length) {
    return <Badge variant="subtle">Solo drafting</Badge>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {members.slice(0, 6).map((member) => {
        const initials = member.name
          ? member.name
              .split(' ')
              .slice(0, 2)
              .map((part) => part[0])
              .join('')
          : phoneToInitials(member.phone);

        return (
          <div key={member.user_id} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-2 py-1.5 pr-3">
            <Avatar initials={initials} className={cn('h-8 w-8 text-[10px]')} />
            <div>
              <p className="text-xs font-medium text-white">{member.name}</p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-300/80">Currently Editing</p>
            </div>
          </div>
        );
      })}
      {members.length > 6 ? <Badge variant="subtle">+{members.length - 6} more</Badge> : null}
    </div>
  );
}