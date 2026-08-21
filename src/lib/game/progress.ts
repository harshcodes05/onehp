import type { Objective, Mission } from '@/types/database';
import type { TargetType } from '@/types/game';

/**
 * Progress Calculation Service
 *
 * Different target types use different progress formulas:
 * - CUSTOM: progress = (completed missions / total missions) × 100
 * - COUNT: progress = (current_value / target_value) × 100
 * - NUMERIC: progress = (current_value / target_value) × 100
 * - DURATION: progress = (current_value / target_value) × 100
 */

export interface ProgressInfo {
  percentage: number;
  label: string;
}

/**
 * Calculate progress for a mission-based objective (CUSTOM type).
 */
export function calculateMissionProgress(
  completedMissions: number,
  totalMissions: number
): ProgressInfo {
  if (totalMissions === 0) {
    return { percentage: 0, label: '0 / 0 Missions' };
  }
  const percentage = Math.round((completedMissions / totalMissions) * 100);
  return {
    percentage: Math.min(percentage, 100),
    label: `${completedMissions} / ${totalMissions} Missions Complete`,
  };
}

/**
 * Calculate progress for a value-based objective (COUNT, NUMERIC, DURATION).
 */
export function calculateValueProgress(
  currentValue: number,
  targetValue: number | null,
  unit: string | null
): ProgressInfo {
  if (!targetValue || targetValue === 0) {
    return { percentage: 0, label: `${currentValue} ${unit || ''}`.trim() };
  }
  const percentage = Math.round((currentValue / targetValue) * 100);
  const unitLabel = unit ? ` ${unit}` : '';
  return {
    percentage: Math.min(percentage, 100),
    label: `${currentValue}${unitLabel} / ${targetValue}${unitLabel}`,
  };
}

/**
 * Calculate progress based on objective target type.
 */
export function calculateObjectiveProgress(
  objective: Objective,
  completedMissions: number,
  totalMissions: number
): ProgressInfo {
  const targetType: TargetType = objective.target_type;

  switch (targetType) {
    case 'CUSTOM':
      return calculateMissionProgress(completedMissions, totalMissions);
    case 'COUNT':
    case 'NUMERIC':
    case 'DURATION':
      return calculateValueProgress(
        objective.current_value,
        objective.target_value,
        objective.unit
      );
    default:
      return calculateMissionProgress(completedMissions, totalMissions);
  }
}

/**
 * Get the unit label for display based on target type.
 */
export function getTargetTypeUnit(targetType: TargetType): string {
  switch (targetType) {
    case 'DURATION':
      return 'hours';
    case 'COUNT':
      return 'items';
    case 'NUMERIC':
      return '';
    default:
      return '';
  }
}
