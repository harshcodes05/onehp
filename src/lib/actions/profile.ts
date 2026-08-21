'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { GameMode } from '@/types/game';

export async function getProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return profile;
}

export async function completeOnboarding(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const displayName = formData.get('displayName') as string;
  const gameMode = formData.get('gameMode') as GameMode;

  if (!displayName || !gameMode) {
    return { error: 'Player name and game mode are required.' };
  }

  if (!['NORMAL', 'HARD', 'NIGHTMARE'].includes(gameMode)) {
    return { error: 'Invalid game mode.' };
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      display_name: displayName.trim(),
      game_mode: gameMode,
      onboarding_completed: true,
    })
    .eq('id', user.id);

  if (error) {
    return { error: error.message };
  }

  // Create PLAYER_CREATED event
  await supabase.from('game_events').insert({
    user_id: user.id,
    event_type: 'PLAYER_CREATED',
    related_entity_type: 'profile',
    related_entity_id: user.id,
    metadata: {
      display_name: displayName.trim(),
      game_mode: gameMode,
    },
  });

  redirect('/dashboard');
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const displayName = formData.get('displayName') as string;
  const gameMode = formData.get('gameMode') as GameMode;

  const updates: Record<string, unknown> = {};
  if (displayName) updates.display_name = displayName.trim();
  if (gameMode && ['NORMAL', 'HARD', 'NIGHTMARE'].includes(gameMode)) {
    updates.game_mode = gameMode;
  }

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id);

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}
