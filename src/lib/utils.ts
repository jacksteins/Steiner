import { GradeInfo } from './types';

export function calculateGrade(pointsEarned: number, totalPoints: number): GradeInfo {
  if (totalPoints === 0) {
    return { pointsEarned, totalPoints, percentRaw: 0, percentRounded: 0 };
  }
  const percentRaw = (pointsEarned / totalPoints) * 100;
  const percentRounded = Math.round(percentRaw);
  return { pointsEarned, totalPoints, percentRaw, percentRounded };
}

export function formatGrade(percentRounded: number): string {
  return `${percentRounded}%`;
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function gradeColor(percentRounded: number): string {
  if (percentRounded >= 90) return 'text-green-600';
  if (percentRounded >= 75) return 'text-blue-600';
  if (percentRounded >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

export function gradeBg(percentRounded: number): string {
  if (percentRounded >= 90) return 'bg-green-100 text-green-800';
  if (percentRounded >= 75) return 'bg-blue-100 text-blue-800';
  if (percentRounded >= 60) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
}
