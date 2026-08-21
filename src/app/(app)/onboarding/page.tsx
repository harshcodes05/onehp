'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { completeOnboarding } from '@/lib/actions/profile';
import { GAME_MODE_INFO, type GameMode } from '@/types/game';
import { Swords, Shield, Skull, Zap } from 'lucide-react';

type Step = 'name' | 'mode' | 'confirm';

const modeIcons: Record<GameMode, React.ReactNode> = {
  NORMAL: <Shield className="w-6 h-6" />,
  HARD: <Swords className="w-6 h-6" />,
  NIGHTMARE: <Skull className="w-6 h-6" />,
};

const modeColors: Record<GameMode, string> = {
  NORMAL: 'border-emerald-500/30 hover:border-emerald-500/60 hover:bg-emerald-500/5',
  HARD: 'border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-500/5',
  NIGHTMARE: 'border-red-500/30 hover:border-red-500/60 hover:bg-red-500/5',
};

const modeActiveColors: Record<GameMode, string> = {
  NORMAL: 'border-emerald-500 bg-emerald-500/10',
  HARD: 'border-amber-500 bg-amber-500/10',
  NIGHTMARE: 'border-red-500 bg-red-500/10',
};

const modeTextColors: Record<GameMode, string> = {
  NORMAL: 'text-emerald-400',
  HARD: 'text-amber-400',
  NIGHTMARE: 'text-red-400',
};

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>('name');
  const [playerName, setPlayerName] = useState('');
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleComplete() {
    if (!playerName || !gameMode) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('displayName', playerName);
    formData.append('gameMode', gameMode);

    try {
      const result = await completeOnboarding(formData);
      if (result?.error) {
        setError(result.error);
        setLoading(false);
      }
    } catch {
      // redirect throws
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-lg space-y-8">
        {/* Logo */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black tracking-tighter text-zinc-100">
            ONE<span className="text-amber-500">HP</span>
          </h1>
        </div>

        {/* Step: Name */}
        {step === 'name' && (
          <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-zinc-100">
                What should we call you, Player?
              </h2>
              <p className="text-sm text-zinc-500">Choose your identity for this run.</p>
            </div>

            <div className="space-y-4">
              <Input
                id="playerName"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your player name"
                className="h-12 text-center text-lg"
                maxLength={30}
                autoFocus
              />
              <Button
                className="w-full h-12 text-base"
                onClick={() => {
                  if (playerName.trim()) {
                    setStep('mode');
                  }
                }}
                disabled={!playerName.trim()}
              >
                CONTINUE
              </Button>
            </div>
          </div>
        )}

        {/* Step: Game Mode */}
        {step === 'mode' && (
          <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-zinc-100">
                SELECT YOUR MODE
              </h2>
              <p className="text-sm text-zinc-500">This affects your XP multiplier.</p>
            </div>

            <div className="space-y-3">
              {(Object.keys(GAME_MODE_INFO) as GameMode[]).map((mode) => {
                const info = GAME_MODE_INFO[mode];
                const isSelected = gameMode === mode;

                return (
                  <button
                    key={mode}
                    onClick={() => setGameMode(mode)}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left cursor-pointer ${
                      isSelected ? modeActiveColors[mode] : modeColors[mode]
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={modeTextColors[mode]}>{modeIcons[mode]}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold tracking-wide ${modeTextColors[mode]}`}>
                            {info.label}
                          </span>
                          <span className="text-xs text-zinc-500 font-mono">
                            {info.multiplier} XP
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{info.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setStep('name')}
              >
                BACK
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  if (gameMode) setStep('confirm');
                }}
                disabled={!gameMode}
              >
                CONTINUE
              </Button>
            </div>
          </div>
        )}

        {/* Step: Confirmation */}
        {step === 'confirm' && gameMode && (
          <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
            <Card className="border-zinc-800 bg-zinc-950/80">
              <CardContent className="p-8 text-center space-y-6">
                <div className="space-y-1">
                  <Zap className="w-10 h-10 text-amber-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-black text-zinc-100 tracking-tight">
                    PLAYER CREATED
                  </h2>
                </div>

                <div className="space-y-3 text-left mx-auto max-w-xs">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <span className="text-sm text-zinc-500 uppercase tracking-wider">Name</span>
                    <span className="font-bold text-zinc-100">{playerName}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <span className="text-sm text-zinc-500 uppercase tracking-wider">Mode</span>
                    <span className={`font-bold ${modeTextColors[gameMode]}`}>{gameMode}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-zinc-500 uppercase tracking-wider">Level</span>
                    <span className="font-bold text-zinc-100">1</span>
                  </div>
                </div>

                <p className="text-sm text-zinc-400 tracking-wider uppercase pt-2">
                  Your run begins now.
                </p>

                {error && (
                  <div className="rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {error}
                  </div>
                )}

                <Button
                  className="w-full h-12 text-base"
                  onClick={handleComplete}
                  disabled={loading}
                >
                  {loading ? 'ENTERING...' : 'ENTER ONEHP'}
                </Button>
              </CardContent>
            </Card>

            <Button
              variant="ghost"
              className="w-full text-zinc-500"
              onClick={() => setStep('mode')}
              disabled={loading}
            >
              ← Go back
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
