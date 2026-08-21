'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { TargetType, RunType } from '@/types/game';

export async function createObjective(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const title = formData.get('title') as string;
  const description = formData.get('description') as string | null;
  const category = formData.get('category') as string | null;
  const targetType = (formData.get('targetType') as TargetType) || 'CUSTOM';
  const targetValue = formData.get('targetValue') ? Number(formData.get('targetValue')) : null;
  const unit = formData.get('unit') as string | null;
  const deadline = formData.get('deadline') as string | null;

  if (!title?.trim()) {
    return { error: 'Objective name is required.' };
  }

  const { data, error } = await supabase
    .from('objectives')
    .insert({
      user_id: user.id,
      title: title.trim(),
      description: description?.trim() || null,
      category: category?.trim() || null,
      target_type: targetType,
      target_value: targetValue,
      unit: unit?.trim() || null,
      deadline: deadline || null,
      run_type: 'SOLO' as RunType,
      status: 'ACTIVE',
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Create event
  await supabase.from('game_events').insert({
    user_id: user.id,
    event_type: 'OBJECTIVE_CREATED',
    related_entity_type: 'objective',
    related_entity_id: data.id,
    metadata: { title: title.trim() },
  });

  return { success: true, objectiveId: data.id };
}

export async function getObjectives() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: objectives } = await supabase
    .from('objectives')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (!objectives) return [];

  // Get mission counts for each objective
  const objectivesWithProgress = await Promise.all(
    objectives.map(async (obj) => {
      const { data: missions } = await supabase
        .from('missions')
        .select('status')
        .eq('user_id', user.id)
        .in(
          'quest_id',
          (
            await supabase
              .from('quests')
              .select('id')
              .eq('user_id', user.id)
              .in(
                'checkpoint_id',
                (
                  await supabase
                    .from('checkpoints')
                    .select('id')
                    .eq('objective_id', obj.id)
                ).data?.map((c) => c.id) || []
              )
          ).data?.map((q) => q.id) || []
        );

      const totalMissions = missions?.length || 0;
      const completedMissions = missions?.filter((m) => m.status === 'COMPLETED').length || 0;

      let progressPercentage = 0;
      if (obj.target_type === 'CUSTOM') {
        progressPercentage = totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0;
      } else {
        progressPercentage = obj.target_value ? Math.round((obj.current_value / obj.target_value) * 100) : 0;
      }

      return {
        ...obj,
        total_missions: totalMissions,
        completed_missions: completedMissions,
        progress_percentage: Math.min(progressPercentage, 100),
      };
    })
  );

  return objectivesWithProgress;
}

export async function getObjectiveDetail(objectiveId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: objective } = await supabase
    .from('objectives')
    .select('*')
    .eq('id', objectiveId)
    .eq('user_id', user.id)
    .single();

  if (!objective) return null;

  const { data: checkpoints } = await supabase
    .from('checkpoints')
    .select('*')
    .eq('objective_id', objectiveId)
    .eq('user_id', user.id)
    .order('position', { ascending: true });

  const checkpointsWithQuests = await Promise.all(
    (checkpoints || []).map(async (cp) => {
      const { data: quests } = await supabase
        .from('quests')
        .select('*')
        .eq('checkpoint_id', cp.id)
        .eq('user_id', user.id)
        .order('position', { ascending: true });

      const questsWithMissions = await Promise.all(
        (quests || []).map(async (q) => {
          const { data: missions } = await supabase
            .from('missions')
            .select('*')
            .eq('quest_id', q.id)
            .eq('user_id', user.id)
            .order('position', { ascending: true });

          return { ...q, missions: missions || [] };
        })
      );

      return { ...cp, quests: questsWithMissions };
    })
  );

  // Calculate mission totals
  let totalMissions = 0;
  let completedMissions = 0;
  checkpointsWithQuests.forEach((cp) => {
    cp.quests.forEach((q) => {
      totalMissions += q.missions.length;
      completedMissions += q.missions.filter((m) => m.status === 'COMPLETED').length;
    });
  });

  return {
    ...objective,
    checkpoints: checkpointsWithQuests,
    total_missions: totalMissions,
    completed_missions: completedMissions,
  };
}

export async function updateObjectiveValue(objectiveId: string, currentValue: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('objectives')
    .update({ current_value: currentValue })
    .eq('id', objectiveId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function deleteObjective(objectiveId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('objectives')
    .delete()
    .eq('id', objectiveId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function updateObjective(objectiveId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const title = formData.get('title') as string;
  const description = formData.get('description') as string | null;
  const category = formData.get('category') as string | null;
  const deadline = formData.get('deadline') as string | null;

  if (!title?.trim()) return { error: 'Title is required.' };

  const { error } = await supabase
    .from('objectives')
    .update({
      title: title.trim(),
      description: description?.trim() || null,
      category: category?.trim() || null,
      deadline: deadline || null,
    })
    .eq('id', objectiveId)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  return { success: true };
}
