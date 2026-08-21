// ─── Database Row Types (matching Supabase schema) ──────────────────────────

import type { GameMode, TargetType, RunType, ObjectiveStatus, EntityStatus, Difficulty, EventType } from './game';

export interface Profile {
  id: string;
  display_name: string | null;
  level: number;
  current_xp: number;
  total_xp: number;
  game_mode: GameMode;
  current_streak: number;
  missions_completed: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Objective {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string | null;
  target_type: TargetType;
  current_value: number;
  target_value: number | null;
  unit: string | null;
  deadline: string | null;
  run_type: RunType;
  status: ObjectiveStatus;
  created_at: string;
  updated_at: string;
}

export interface Checkpoint {
  id: string;
  objective_id: string;
  user_id: string;
  title: string;
  description: string | null;
  position: number;
  status: EntityStatus;
  created_at: string;
  updated_at: string;
}

export interface Quest {
  id: string;
  checkpoint_id: string;
  user_id: string;
  title: string;
  description: string | null;
  position: number;
  status: EntityStatus;
  created_at: string;
  updated_at: string;
}

export interface Mission {
  id: string;
  quest_id: string;
  user_id: string;
  title: string;
  description: string | null;
  difficulty: Difficulty;
  position: number;
  due_date: string | null;
  status: EntityStatus;
  completed_at: string | null;
  xp_awarded: number | null;
  created_at: string;
  updated_at: string;
}

export interface GameEvent {
  id: string;
  user_id: string;
  event_type: EventType;
  related_entity_type: string | null;
  related_entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

// ─── Extended Types (with nested relations) ─────────────────────────────────

export interface ObjectiveWithProgress extends Objective {
  total_missions: number;
  completed_missions: number;
  progress_percentage: number;
}

export interface CheckpointWithQuests extends Checkpoint {
  quests: QuestWithMissions[];
}

export interface QuestWithMissions extends Quest {
  missions: Mission[];
}

export interface ObjectiveDetail extends Objective {
  checkpoints: CheckpointWithQuests[];
  total_missions: number;
  completed_missions: number;
}

// ─── RPC Response Types ─────────────────────────────────────────────────────

export interface CompleteMissionResult {
  success: boolean;
  xp_awarded: number;
  new_total_xp: number;
  new_level: number;
  new_current_xp: number;
  leveled_up: boolean;
  old_level: number;
}

export interface UncompleteMissionResult {
  success: boolean;
  xp_removed: number;
  new_total_xp: number;
  new_level: number;
  new_current_xp: number;
}
