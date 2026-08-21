/**
 * Level System
 *
 * XP required to advance from level N to level N+1:
 *   XP_REQUIRED = 500 + ((N - 1) × 250)
 *
 * Level 1 → 2: 500 XP
 * Level 2 → 3: 750 XP
 * Level 3 → 4: 1000 XP
 * Level 4 → 5: 1250 XP
 * ...
 *
 * total_xp is the canonical value. Level and current_xp are derived.
 */

/**
 * XP required to advance from a given level to the next level.
 */
export function xpRequiredForLevel(level: number): number {
  return 500 + (level - 1) * 250;
}

/**
 * Given a total XP value, calculate the current level, XP within current level,
 * and XP needed for the next level.
 */
export function calculateLevelFromTotalXP(totalXP: number): {
  level: number;
  currentXP: number;
  xpForNextLevel: number;
} {
  let level = 1;
  let remainingXP = totalXP;

  while (true) {
    const required = xpRequiredForLevel(level);
    if (remainingXP < required) {
      return {
        level,
        currentXP: remainingXP,
        xpForNextLevel: required,
      };
    }
    remainingXP -= required;
    level++;
  }
}

/**
 * Calculate the total XP needed to reach a given level from level 1.
 */
export function totalXPForLevel(targetLevel: number): number {
  let total = 0;
  for (let l = 1; l < targetLevel; l++) {
    total += xpRequiredForLevel(l);
  }
  return total;
}
