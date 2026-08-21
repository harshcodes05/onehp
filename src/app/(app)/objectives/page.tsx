import Link from 'next/link';
import { getObjectives } from '@/lib/actions/objectives';
import { ObjectiveCard } from '@/components/dashboard/objective-card';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Target } from 'lucide-react';
import type { ObjectiveWithProgress } from '@/types/database';

export default async function ObjectivesPage() {
  const objectives = (await getObjectives()) as ObjectiveWithProgress[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Objectives</h1>
          <p className="text-sm text-zinc-500 mt-1">Your active campaigns and goals.</p>
        </div>
        <Link href="/objectives/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            NEW OBJECTIVE
          </Button>
        </Link>
      </div>

      {objectives.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {objectives.map((obj) => (
            <ObjectiveCard key={obj.id} objective={obj} />
          ))}
        </div>
      ) : (
        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardContent className="p-0">
            <EmptyState
              icon={<Target className="h-10 w-10" />}
              title="No Active Objectives"
              description="A run without an objective goes nowhere."
              action={{
                label: 'CREATE YOUR FIRST OBJECTIVE',
                href: '/objectives/new',
              }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
