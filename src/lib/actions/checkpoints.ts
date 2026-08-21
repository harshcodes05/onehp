'use server';

import { createClient } from '@/lib/supabase/server';

export async function createCheckpoint(objectiveId: string, title: string, description?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  // Get max position
  const { data: existing } = await supabase
    .from('checkpoints')
    .select('position')
    .eq('objective_id', objectiveId)
    .eq('user_id', user.id)
    .order('position', { ascending: false })
    .limit(1);

  const nextPosition = existing && existing.length > 0 ? existing[0].position + 1 : 0;

  const { data, error } = await supabase
    .from('checkpoints')
    .insert({
      objective_id: objectiveId,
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
    event_type: 'CHECKPOINT_CREATED',
    related_entity_type: 'checkpoint',
    related_entity_id: data.id,
    metadata: { title: title.trim(), objective_id: objectiveId },
  });

  return { success: true, checkpoint: data };
}

export async function updateCheckpoint(checkpointId: string, title: string, description?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('checkpoints')
    .update({
      title: title.trim(),
      description: description?.trim() || null,
    })
    .eq('id', checkpointId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function deleteCheckpoint(checkpointId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('checkpoints')
    .delete()
    .eq('id', checkpointId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function reorderCheckpoint(checkpointId: string, objectiveId: string, direction: 'up' | 'down') {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { data: checkpoints } = await supabase
    .from('checkpoints')
    .select('id, position')
    .eq('objective_id', objectiveId)
    .eq('user_id', user.id)
    .order('position', { ascending: true });

  if (!checkpoints) return { error: 'No checkpoints found' };

  const idx = checkpoints.findIndex((c) => c.id === checkpointId);
  if (idx === -1) return { error: 'Checkpoint not found' };

  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= checkpoints.length) return { success: true };

  // Swap positions
  await supabase
    .from('checkpoints')
    .update({ position: checkpoints[swapIdx].position })
    .eq('id', checkpointId)
    .eq('user_id', user.id);

  await supabase
    .from('checkpoints')
    .update({ position: checkpoints[idx].position })
    .eq('id', checkpoints[swapIdx].id)
    .eq('user_id', user.id);

  return { success: true };
}
