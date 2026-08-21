'use server';

import { createClient } from '@/lib/supabase/server';
import type { Difficulty } from '@/types/game';
import type { CompleteMissionResult, UncompleteMissionResult } from '@/types/database';

export async function createMission(
  questId: string,
  title: string,
  difficulty: Difficulty,
  description?: string,
  dueDate?: string
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { data: existing } = await supabase
    .from('missions')
    .select('position')
    .eq('quest_id', questId)
    .eq('user_id', user.id)
    .order('position', { ascending: false })
    .limit(1);

  const nextPosition = existing && existing.length > 0 ? existing[0].position + 1 : 0;

  const { data, error } = await supabase
    .from('missions')
    .insert({
      quest_id: questId,
      user_id: user.id,
      title: title.trim(),
      description: description?.trim() || null,
      difficulty,
      position: nextPosition,
      due_date: dueDate || null,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  await supabase.from('game_events').insert({
    user_id: user.id,
    event_type: 'MISSION_CREATED',
    related_entity_type: 'mission',
    related_entity_id: data.id,
    metadata: { title: title.trim(), difficulty, quest_id: questId },
  });

  return { success: true, mission: data };
}

export async function updateMission(
  missionId: string,
  title: string,
  difficulty: Difficulty,
  description?: string,
  dueDate?: string
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('missions')
    .update({
      title: title.trim(),
      description: description?.trim() || null,
      difficulty,
      due_date: dueDate || null,
    })
    .eq('id', missionId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function deleteMission(missionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('missions')
    .delete()
    .eq('id', missionId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}

/**
 * Complete a mission atomically via the PostgreSQL RPC function.
 * All XP, leveling, and event creation happens in a single transaction.
 */
export async function completeMission(missionId: string): Promise<CompleteMissionResult & { error?: string }> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('complete_mission', {
    p_mission_id: missionId,
  });

  if (error) {
    return { success: false, xp_awarded: 0, new_total_xp: 0, new_level: 0, new_current_xp: 0, leveled_up: false, old_level: 0, error: error.message };
  }

  return data as CompleteMissionResult;
}

/**
 * Uncomplete a mission atomically via the PostgreSQL RPC function.
 */
export async function uncompleteMission(missionId: string): Promise<UncompleteMissionResult & { error?: string }> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('uncomplete_mission', {
    p_mission_id: missionId,
  });

  if (error) {
    return { success: false, xp_removed: 0, new_total_xp: 0, new_level: 0, new_current_xp: 0, error: error.message };
  }

  return data as UncompleteMissionResult;
}

export async function reorderMission(missionId: string, questId: string, direction: 'up' | 'down') {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { data: missions } = await supabase
    .from('missions')
    .select('id, position')
    .eq('quest_id', questId)
    .eq('user_id', user.id)
    .order('position', { ascending: true });

  if (!missions) return { error: 'No missions found' };

  const idx = missions.findIndex((m) => m.id === missionId);
  if (idx === -1) return { error: 'Mission not found' };

  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= missions.length) return { success: true };

  await supabase
    .from('missions')
    .update({ position: missions[swapIdx].position })
    .eq('id', missionId)
    .eq('user_id', user.id);

  await supabase
    .from('missions')
    .update({ position: missions[idx].position })
    .eq('id', missions[swapIdx].id)
    .eq('user_id', user.id);

  return { success: true };
}

export async function getTodaysMissions() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const today = new Date().toISOString().split('T')[0];

  const { data } = await supabase
    .from('missions')
    .select('*')
    .eq('user_id', user.id)
    .eq('due_date', today)
    .eq('status', 'ACTIVE')
    .order('position', { ascending: true });

  return data || [];
}
