import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface XPBarProps {
  currentXP: number;
  xpForNextLevel: number;
  level: number;
  className?: string;
  showLabel?: boolean;
}

export function XPBar({ currentXP, xpForNextLevel, level, className, showLabel = true }: XPBarProps) {
  const percentage = xpForNextLevel > 0 ? Math.round((currentXP / xpForNextLevel) * 100) : 0;

  return (
    <div className={cn('space-y-1', className)}>
      {showLabel && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500 font-medium">
            LEVEL {level}
          </span>
          <span className="text-zinc-500 font-mono">
            {currentXP} / {xpForNextLevel} XP
          </span>
        </div>
      )}
      <Progress value={percentage} className="h-2" />
    </div>
  );
}
