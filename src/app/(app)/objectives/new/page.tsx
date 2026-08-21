'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createObjective } from '@/lib/actions/objectives';
import type { TargetType } from '@/types/game';
import { Target, Hash, Calculator, Clock } from 'lucide-react';

const targetTypes: { value: TargetType; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'CUSTOM',
    label: 'CUSTOM',
    description: 'Progress tracked by completing missions. No numeric target.',
    icon: <Target className="h-5 w-5" />,
  },
  {
    value: 'COUNT',
    label: 'COUNT',
    description: 'Track a count towards a target number. e.g., Read 20 books.',
    icon: <Hash className="h-5 w-5" />,
  },
  {
    value: 'NUMERIC',
    label: 'NUMERIC',
    description: 'Track a numeric value towards a target. e.g., Save ₹100,000.',
    icon: <Calculator className="h-5 w-5" />,
  },
  {
    value: 'DURATION',
    label: 'DURATION',
    description: 'Track hours spent towards a target. e.g., Practice 100 hours.',
    icon: <Clock className="h-5 w-5" />,
  },
];

export default function CreateObjectivePage() {
  const router = useRouter();
  const [targetType, setTargetType] = useState<TargetType>('CUSTOM');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set('targetType', targetType);

    try {
      const result = await createObjective(formData);
      if (result?.error) {
        setError(result.error);
        setLoading(false);
      } else if (result?.objectiveId) {
        router.push(`/objectives/${result.objectiveId}/choose-run`);
      }
    } catch {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Create Objective</h1>
        <p className="text-sm text-zinc-500 mt-1">Define what you want to achieve.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-md border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">OBJECTIVE NAME *</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., Become a Full-Stack Developer"
                required
                className="h-11"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">DESCRIPTION</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe your objective..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">CATEGORY / TAG</Label>
                <Input
                  id="category"
                  name="category"
                  placeholder="e.g., Career, Fitness"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">DEADLINE</Label>
                <Input
                  id="deadline"
                  name="deadline"
                  type="date"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Target Type Selection */}
        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
              Target Type
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {targetTypes.map((tt) => {
              const isSelected = targetType === tt.value;
              return (
                <button
                  key={tt.value}
                  type="button"
                  onClick={() => setTargetType(tt.value)}
                  className={`w-full p-4 rounded-lg border transition-all text-left cursor-pointer ${
                    isSelected
                      ? 'border-amber-500/50 bg-amber-500/5'
                      : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={isSelected ? 'text-amber-400' : 'text-zinc-600'}>
                      {tt.icon}
                    </div>
                    <div>
                      <p className={`font-bold text-sm ${isSelected ? 'text-amber-400' : 'text-zinc-300'}`}>
                        {tt.label}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">{tt.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Dynamic fields for non-CUSTOM types */}
            {targetType !== 'CUSTOM' && (
              <div className="pt-3 space-y-4 border-t border-zinc-800">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="targetValue">TARGET VALUE *</Label>
                    <Input
                      id="targetValue"
                      name="targetValue"
                      type="number"
                      min="1"
                      required
                      placeholder={targetType === 'DURATION' ? '100' : '20'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit">UNIT</Label>
                    <Input
                      id="unit"
                      name="unit"
                      placeholder={
                        targetType === 'DURATION'
                          ? 'hours'
                          : targetType === 'COUNT'
                          ? 'books'
                          : '₹'
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Button type="submit" className="w-full h-11 text-base" disabled={loading}>
          {loading ? 'CREATING...' : 'CREATE OBJECTIVE'}
        </Button>
      </form>
    </div>
  );
}
