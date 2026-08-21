import { Difficulty, GameMode, BASE_XP, MODE_MULTIPLIER } from '@/types/game';

/**
 * Calculate XP awarded for completing a mission.
 * XP = BASE_XP[difficulty] × MODE_MULTIPLIER[gameMode]
 */
export function calculateXP(difficulty: Difficulty, gameMode: GameMode): number {
  return Math.floor(BASE_XP[difficulty] * MODE_MULTIPLIER[gameMode]);
}

/**
 * Get the display string for XP earned.
 */
export function formatXP(xp: number): string {
  return `${xp} XP`;
}
