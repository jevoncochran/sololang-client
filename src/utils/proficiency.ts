import type { ProficiencyBand } from '../services/api';

// Proficiency is a number from 0.0 to 1.0. Red / yellow / green is just how we
// display it. These two boundaries must match the server's (see
// sololang-server/src/vocabulary-items/proficiency.ts).
const RED_MAX = 0.4;
const GREEN_MIN = 0.75;

export function getProficiencyBand(proficiency: number): ProficiencyBand {
  if (proficiency < RED_MAX) return 'RED';
  if (proficiency < GREEN_MIN) return 'YELLOW';
  return 'GREEN';
}

export const PROFICIENCY_BAND_STYLES: Record<
  ProficiencyBand,
  { dot: string; label: string; text: string }
> = {
  RED: { dot: 'bg-red-500', label: 'Red', text: 'text-red-600' },
  YELLOW: { dot: 'bg-yellow-500', label: 'Yellow', text: 'text-yellow-600' },
  GREEN: { dot: 'bg-green-500', label: 'Green', text: 'text-green-600' },
};

export function formatProficiency(proficiency: number): string {
  return `${Math.round(proficiency * 100)}%`;
}
