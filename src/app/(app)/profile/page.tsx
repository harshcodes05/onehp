import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { PlayerHeader } from '@/components/layout/player-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { XPBar } from '@/components/game/xp-bar';
import { xpRequiredForLevel, totalXPForLevel } from '@/lib/game/levels';
import type { Profile } from '@/types/database';
import { GAME_MODE_INFO } from '@/types/game';
import { User, Zap, Shield, Calendar } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) redirect('/onboarding');
  const p = profile as Profile;

  const modeInfo = GAME_MODE_INFO[p.game_mode];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Player Profile</h1>
        <p className="text-sm text-zinc-500 mt-1">Your run statistics and details.</p>
      </div>

      <PlayerHeader profile={p} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-zinc-400 uppercase tracking-wider flex items-center gap-2">
              <Zap className="h-4 w-4" />
              XP Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Total XP Earned</span>
              <span className="font-mono text-amber-400 font-bold">{p.total_xp}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Current Level</span>
              <span className="font-mono text-zinc-100 font-bold">{p.level}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">XP to Next Level</span>
              <span className="font-mono text-zinc-300">{xpRequiredForLevel(p.level) - p.current_xp}</span>
            </div>
            <XPBar currentXP={p.current_xp} xpForNextLevel={xpRequiredForLevel(p.level)} level={p.level} />
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-zinc-400 uppercase tracking-wider flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Game Mode
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Mode</span>
              <span className="font-bold text-zinc-100">{p.game_mode}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">XP Multiplier</span>
              <span className="font-mono text-amber-400">{modeInfo.multiplier}</span>
            </div>
            <p className="text-xs text-zinc-500">{modeInfo.description}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-zinc-800 bg-zinc-950/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-zinc-400 uppercase tracking-wider flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-zinc-400">Email</span>
            <span className="text-zinc-300">{user.email}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-zinc-400">Player Since</span>
            <span className="text-zinc-300">{formatDate(p.created_at)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
