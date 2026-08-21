'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { updateProfile } from '@/lib/actions/profile';
import type { GameMode } from '@/types/game';
import { Settings as SettingsIcon } from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await updateProfile(formData);

    if (result?.error) {
      setMessage({ type: 'error', text: result.error });
    } else {
      setMessage({ type: 'success', text: 'Settings updated successfully.' });
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Settings</h1>
        <p className="text-sm text-zinc-500 mt-1">Update your player settings.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardHeader>
            <CardTitle className="text-sm text-zinc-400 uppercase tracking-wider flex items-center gap-2">
              <SettingsIcon className="h-4 w-4" />
              Player Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {message && (
              <div className={`rounded-md border px-4 py-3 text-sm ${
                message.type === 'success'
                  ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                  : 'border-red-500/20 bg-red-500/10 text-red-400'
              }`}>
                {message.text}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="displayName">PLAYER NAME</Label>
              <Input id="displayName" name="displayName" placeholder="Your player name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gameMode">GAME MODE</Label>
              <Select name="gameMode">
                <SelectTrigger>
                  <SelectValue placeholder="Select game mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NORMAL">NORMAL — 1.0× XP</SelectItem>
                  <SelectItem value="HARD">HARD — 1.5× XP</SelectItem>
                  <SelectItem value="NIGHTMARE">NIGHTMARE — 2.0× XP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? 'SAVING...' : 'SAVE CHANGES'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
