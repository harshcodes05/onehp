// ─── Game Enums & Constants ─────────────────────────────────────────────────

export type GameMode = 'NORMAL' | 'HARD' | 'NIGHTMARE';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'EXTREME';
export type TargetType = 'CUSTOM' | 'COUNT' | 'NUMERIC' | 'DURATION';
export type RunType = 'SOLO' | 'GAME_MASTER';
export type ObjectiveStatus = 'ACTIVE' | 'COMPLETED' | 'ABANDONED';
export type EntityStatus = 'ACTIVE' | 'COMPLETED';

export type EventType =
  | 'PLAYER_CREATED'
  | 'OBJECTIVE_CREATED'
  | 'CHECKPOINT_CREATED'
  | 'QUEST_CREATED'
  | 'MISSION_CREATED'
  | 'MISSION_COMPLETED'
  | 'MISSION_UNCOMPLETED'
  | 'XP_EARNED'
  | 'LEVEL_UP';

// ─── XP Constants ───────────────────────────────────────────────────────────

export const BASE_XP: Record<Difficulty, number> = {
  EASY: 25,
  MEDIUM: 50,
  HARD: 100,
  EXTREME: 200,
};

export const MODE_MULTIPLIER: Record<GameMode, number> = {
  NORMAL: 1.0,
  HARD: 1.5,
  NIGHTMARE: 2.0,
};

// ─── Game Mode Display ──────────────────────────────────────────────────────

export const GAME_MODE_INFO: Record<GameMode, { label: string; description: string; multiplier: string }> = {
  NORMAL: {
    label: 'NORMAL',
    description: 'Standard XP rewards. A balanced run for consistent progress.',
    multiplier: '1.0×',
  },
  HARD: {
    label: 'HARD',
    description: 'Increased XP rewards. For those who push harder.',
    multiplier: '1.5×',
  },
  NIGHTMARE: {
    label: 'NIGHTMARE',
    description: 'Maximum XP rewards. No margin for error.',
    multiplier: '2.0×',
  },
};

// ─── Difficulty Display ─────────────────────────────────────────────────────

export const DIFFICULTY_INFO: Record<Difficulty, { label: string; color: string; xp: number }> = {
  EASY: { label: 'EASY', color: 'text-emerald-400', xp: 25 },
  MEDIUM: { label: 'MEDIUM', color: 'text-amber-400', xp: 50 },
  HARD: { label: 'HARD', color: 'text-orange-400', xp: 100 },
  EXTREME: { label: 'EXTREME', color: 'text-red-400', xp: 200 },
};
