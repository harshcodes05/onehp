'use server';

import { createClient } from '@/lib/supabase/server';
import type { GameEvent } from '@/types/database';

export async function getRecentEvents(limit: number = 20): Promise<GameEvent[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('game_events')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);

  return (data || []) as GameEvent[];
}

export async function getAllEvents(limit: number = 50): Promise<GameEvent[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('game_events')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);

  return (data || []) as GameEvent[];
}

/**
 * Format a game event into a human-readable string.
 */
export function formatGameEvent(event: GameEvent): { icon: string; text: string } {
  const meta = event.metadata as Record<string, unknown>;

  switch (event.event_type) {
    case 'PLAYER_CREATED':
      return { icon: '🎮', text: `Player "${meta.display_name}" created` };
    case 'OBJECTIVE_CREATED':
      return { icon: '⚔', text: `Created objective "${meta.title}"` };
    case 'CHECKPOINT_CREATED':
      return { icon: '🏁', text: `Created checkpoint "${meta.title}"` };
    case 'QUEST_CREATED':
      return { icon: '📜', text: `Created quest "${meta.title}"` };
    case 'MISSION_CREATED':
      return { icon: '📋', text: `Created mission "${meta.title}"` };
    case 'MISSION_COMPLETED':
      return { icon: '✅', text: `Completed "${meta.mission_title}"` };
    case 'MISSION_UNCOMPLETED':
      return { icon: '↩', text: `Uncompleted "${meta.mission_title}"` };
    case 'XP_EARNED':
      return { icon: '⚡', text: `Earned ${meta.xp} XP` };
    case 'LEVEL_UP':
      return { icon: '🎯', text: `Reached Level ${meta.new_level}` };
    default:
      return { icon: '•', text: event.event_type };
  }
}
