import { Badge } from '@/components/ui/badge';
import type { Mission } from '@/types/database';
import { Circle, Calendar } from 'lucide-react';

interface TodaysMissionsProps {
  missions: Mission[];
}

export function TodaysMissions({ missions }: TodaysMissionsProps) {
  if (missions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-zinc-500">No missions scheduled for today.</p>
        <p className="text-xs text-zinc-600 mt-1">Set due dates on missions to see them here.</p>
      </div>
    );
  }

  const difficultyVariant: Record<string, 'easy' | 'medium' | 'hard' | 'extreme'> = {
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard',
    EXTREME: 'extreme',
  };

  return (
    <div className="space-y-1">
      {missions.map((mission) => (
        <div
          key={mission.id}
          className="flex items-center gap-3 py-2 px-3 rounded-md hover:bg-zinc-800/30 transition-colors"
        >
          <Circle className="h-3.5 w-3.5 text-zinc-600 shrink-0" />
          <span className="text-sm text-zinc-300 flex-1 min-w-0 truncate">{mission.title}</span>
          <Badge variant={difficultyVariant[mission.difficulty] || 'medium'} className="shrink-0">
            {mission.difficulty}
          </Badge>
        </div>
      ))}
    </div>
  );
}
