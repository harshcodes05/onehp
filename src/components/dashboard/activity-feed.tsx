import type { GameEvent } from '@/types/database';
import { formatGameEvent } from '@/lib/actions/game-events';
import { timeAgo } from '@/lib/utils';

interface ActivityFeedProps {
  events: GameEvent[];
}

export function ActivityFeed({ events }: ActivityFeedProps) {
  if (events.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-zinc-500">No activity yet.</p>
        <p className="text-xs text-zinc-600 mt-1">Complete missions to see your progress here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {events.map((event) => {
        const { icon, text } = formatGameEvent(event);
        return (
          <div
            key={event.id}
            className="flex items-center gap-3 py-2 px-3 rounded-md hover:bg-zinc-800/30 transition-colors"
          >
            <span className="text-base shrink-0">{icon}</span>
            <span className="text-sm text-zinc-300 flex-1 min-w-0 truncate">{text}</span>
            <span className="text-xs text-zinc-600 shrink-0">{timeAgo(event.created_at)}</span>
          </div>
        );
      })}
    </div>
  );
}
