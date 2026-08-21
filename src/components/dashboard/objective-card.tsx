import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import type { ObjectiveWithProgress } from '@/types/database';
import { formatDate } from '@/lib/utils';
import { Target, Calendar } from 'lucide-react';

interface ObjectiveCardProps {
  objective: ObjectiveWithProgress;
}

export function ObjectiveCard({ objective }: ObjectiveCardProps) {
  return (
    <Link href={`/objectives/${objective.id}`}>
      <Card className="border-zinc-800 bg-zinc-950/50 hover:border-zinc-700 hover:bg-zinc-900/50 transition-all cursor-pointer group">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <Target className="h-4 w-4 text-amber-500 shrink-0" />
              <h3 className="font-semibold text-zinc-100 truncate group-hover:text-amber-400 transition-colors">
                {objective.title}
              </h3>
            </div>
            {objective.category && (
              <Badge variant="secondary" className="ml-2 shrink-0">{objective.category}</Badge>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">
                {objective.completed_missions} / {objective.total_missions} Missions Complete
              </span>
              <span className="font-mono text-amber-400 font-bold">
                {objective.progress_percentage}%
              </span>
            </div>
            <Progress value={objective.progress_percentage} />

            {objective.deadline && (
              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <Calendar className="h-3 w-3" />
                <span>Due {formatDate(objective.deadline)}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
