'use client';

import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Swords, Bot, Check, Lock, Sparkles, Target, Brain, Zap, BarChart3, Route } from 'lucide-react';

export default function ChooseRunPage() {
  const router = useRouter();
  const params = useParams();
  const objectiveId = params.id as string;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-zinc-100 tracking-tight uppercase">
          Choose Your Run
        </h1>
        <p className="text-sm text-zinc-500">How will you build the path to your objective?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SOLO RUN */}
        <Card className="border-zinc-800 bg-zinc-950/50 hover:border-amber-500/30 transition-all group">
          <CardContent className="p-6 space-y-6">
            <div className="text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center group-hover:bg-amber-500/15 transition-colors">
                <Swords className="h-7 w-7 text-amber-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-zinc-100">SOLO RUN</h2>
                <Badge variant="outline" className="mt-1 border-emerald-500/30 text-emerald-400">FREE</Badge>
              </div>
            </div>

            <p className="text-sm text-zinc-400 text-center">
              Build your own path. You define every checkpoint, quest, and mission.
            </p>

            <ul className="space-y-2">
              {[
                { icon: <Target className="h-3.5 w-3.5" />, text: 'Unlimited objectives' },
                { icon: <Route className="h-3.5 w-3.5" />, text: 'Create checkpoints' },
                { icon: <Sparkles className="h-3.5 w-3.5" />, text: 'Create quests' },
                { icon: <Check className="h-3.5 w-3.5" />, text: 'Create missions' },
                { icon: <BarChart3 className="h-3.5 w-3.5" />, text: 'Track progress' },
                { icon: <Zap className="h-3.5 w-3.5" />, text: 'Earn XP & Level up' },
              ].map(({ icon, text }) => (
                <li key={text} className="flex items-center gap-2 text-sm text-zinc-300">
                  <span className="text-amber-500">{icon}</span>
                  {text}
                </li>
              ))}
            </ul>

            <Button
              className="w-full h-11"
              onClick={() => router.push(`/objectives/${objectiveId}`)}
            >
              START SOLO RUN
            </Button>
          </CardContent>
        </Card>

        {/* GAME MASTER RUN */}
        <Card className="border-zinc-800 bg-zinc-950/50 opacity-60">
          <CardContent className="p-6 space-y-6">
            <div className="text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                <Bot className="h-7 w-7 text-purple-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-zinc-100">GAME MASTER RUN</h2>
                <Badge variant="outline" className="mt-1 border-purple-500/30 text-purple-400">COMING SOON</Badge>
              </div>
            </div>

            <p className="text-sm text-zinc-400 text-center">
              Set the objective. The Game Master creates and adapts the entire campaign for you.
            </p>

            <ul className="space-y-2">
              {[
                { icon: <Brain className="h-3.5 w-3.5" />, text: 'AI-generated roadmap' },
                { icon: <Sparkles className="h-3.5 w-3.5" />, text: 'Personalized quests' },
                { icon: <BarChart3 className="h-3.5 w-3.5" />, text: 'Adaptive difficulty' },
                { icon: <Route className="h-3.5 w-3.5" />, text: 'Dynamic catch-up plans' },
                { icon: <Zap className="h-3.5 w-3.5" />, text: 'Performance analysis' },
              ].map(({ icon, text }) => (
                <li key={text} className="flex items-center gap-2 text-sm text-zinc-500">
                  <span className="text-purple-500">{icon}</span>
                  {text}
                </li>
              ))}
            </ul>

            <Button variant="outline" className="w-full h-11" disabled>
              <Lock className="h-4 w-4 mr-2" />
              COMING SOON
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
