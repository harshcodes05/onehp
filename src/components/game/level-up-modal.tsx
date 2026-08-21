'use client';

import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';

interface LevelUpModalProps {
  open: boolean;
  onClose: () => void;
  newLevel: number;
}

export function LevelUpModal({ open, onClose, newLevel }: LevelUpModalProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm text-center border-amber-500/20 bg-zinc-950">
        <div className="py-8 space-y-6">
          <div className="relative">
            <div className="w-20 h-20 mx-auto rounded-full bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center animate-[pulse-glow_2s_ease-in-out_infinite]">
              <Zap className="w-10 h-10 text-amber-500" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-zinc-100 tracking-tight uppercase">
              Level Up!
            </h2>
            <p className="text-4xl font-black text-amber-500">
              LEVEL {newLevel}
            </p>
            <p className="text-sm text-zinc-500 uppercase tracking-wider">
              Reached
            </p>
          </div>

          <p className="text-sm text-zinc-400 tracking-wider uppercase">
            The run continues.
          </p>

          <Button onClick={onClose} className="w-full h-11 text-base">
            CONTINUE
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
