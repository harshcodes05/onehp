'use server';

import { createClient } from '@/lib/supabase/server';

export async function createQuest(checkpointId: string, title: string, description?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { data: existing } = await supabase
    .from('quests')
    .select('position')
    .eq('checkpoint_id', checkpointId)
    .eq('user_id', user.id)
    .order('position', { ascending: false })
    .limit(1);

  const nextPosition = existing && existing.length > 0 ? existing[0].position + 1 : 0;

  const { data, error } = await supabase
    .from('quests')
    .insert({
      checkpoint_id: checkpointId,
      user_id: user.id,
      title: title.trim(),
      description: description?.trim() || null,
      position: nextPosition,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  await supabase.from('game_events').insert({
    user_id: user.id,
    event_type: 'QUEST_CREATED',
    related_entity_type: 'quest',
    related_entity_id: data.id,
    metadata: { title: title.trim(), checkpoint_id: checkpointId },
  });

  return { success: true, quest: data };
}

export async function updateQuest(questId: string, title: string, description?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('quests')
    .update({
      title: title.trim(),
      description: description?.trim() || null,
    })
    .eq('id', questId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function deleteQuest(questId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('quests')
    .delete()
    .eq('id', questId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function reorderQuest(questId: string, checkpointId: string, direction: 'up' | 'down') {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { data: quests } = await supabase
    .from('quests')
    .select('id, position')
    .eq('checkpoint_id', checkpointId)
    .eq('user_id', user.id)
    .order('position', { ascending: true });

  if (!quests) return { error: 'No quests found' };

  const idx = quests.findIndex((q) => q.id === questId);
  if (idx === -1) return { error: 'Quest not found' };

  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= quests.length) return { success: true };

  await supabase
    .from('quests')
    .update({ position: quests[swapIdx].position })
    .eq('id', questId)
    .eq('user_id', user.id);

  await supabase
    .from('quests')
    .update({ position: quests[idx].position })
    .eq('id', quests[swapIdx].id)
    .eq('user_id', user.id);

  return { success: true };
}
