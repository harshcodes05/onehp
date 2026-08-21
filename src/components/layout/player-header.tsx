import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import type { Profile } from '@/types/database';
import { xpRequiredForLevel } from '@/lib/game/levels';
import { Flame, CheckCircle2 } from 'lucide-react';

interface PlayerHeaderProps {
  profile: Profile;
}

export function PlayerHeader({ profile }: PlayerHeaderProps) {
  const xpForNext = xpRequiredForLevel(profile.level);
  const xpPercentage = xpForNext > 0 ? Math.round((profile.current_xp / xpForNext) * 100) : 0;

  const modeColor: Record<string, string> = {
    NORMAL: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    HARD: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    NIGHTMARE: 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
        {/* Player Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-xs text-zinc-500 uppercase tracking-wider">Player</span>
            <Badge variant="outline" className={modeColor[profile.game_mode] || ''}>
              {profile.game_mode}
            </Badge>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 truncate">
            {profile.display_name || 'Unknown Player'}
          </h2>
        </div>

        {/* Level & XP */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-zinc-400">
              LEVEL <span className="text-amber-400 font-bold text-lg">{profile.level}</span>
            </span>
            <span className="text-xs text-zinc-500 font-mono">
              {profile.current_xp} / {xpForNext} XP
            </span>
          </div>
          <Progress value={xpPercentage} className="h-2.5" />
        </div>

        {/* Stats */}
        <div className="flex gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-400" />
            <div>
              <p className="text-lg font-bold text-zinc-100">{profile.current_streak}</p>
              <p className="text-xs text-zinc-500">Streak</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <div>
              <p className="text-lg font-bold text-zinc-100">{profile.missions_completed}</p>
              <p className="text-xs text-zinc-500">Missions</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
