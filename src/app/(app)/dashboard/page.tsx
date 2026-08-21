import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { PlayerHeader } from '@/components/layout/player-header';
import { ObjectiveCard } from '@/components/dashboard/objective-card';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { TodaysMissions } from '@/components/dashboard/todays-missions';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getObjectives } from '@/lib/actions/objectives';
import { getRecentEvents } from '@/lib/actions/game-events';
import { getTodaysMissions } from '@/lib/actions/missions';
import { Plus, Target, Clock, Activity } from 'lucide-react';
import type { Profile, ObjectiveWithProgress } from '@/types/database';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) redirect('/onboarding');

  const [objectives, events, todaysMissions] = await Promise.all([
    getObjectives(),
    getRecentEvents(10),
    getTodaysMissions(),
  ]);

  const activeObjectives = (objectives as ObjectiveWithProgress[]).filter(
    (obj) => obj.status === 'ACTIVE'
  );

  return (
    <div className="space-y-6">
      {/* Player Header */}
      <PlayerHeader profile={profile as Profile} />

      {/* Create Objective CTA */}
      <div className="flex justify-end">
        <Link href="/objectives/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            CREATE OBJECTIVE
          </Button>
        </Link>
      </div>

      {/* Active Objectives */}
      <section>
        <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Target className="h-4 w-4" />
          Active Objectives
        </h2>
        {activeObjectives.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeObjectives.map((obj) => (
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
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Missions */}
        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Today&apos;s Missions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TodaysMissions missions={todaysMissions} />
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityFeed events={events} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
