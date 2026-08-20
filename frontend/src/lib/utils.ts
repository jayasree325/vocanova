import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRiskBadgeColor(riskLevel: string) {
  switch (riskLevel?.toUpperCase()) {
    case 'CRITICAL':
      return 'bg-red-500/20 text-red-400 border-red-500/40 shadow-red-500/20';
    case 'HIGH':
      return 'bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-amber-500/20';
    case 'MEDIUM':
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40 shadow-yellow-500/20';
    case 'LOW':
    default:
      return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-emerald-500/20';
  }
}

export function getStatusBadgeColor(status: string) {
  switch (status?.toLowerCase()) {
    case 'mastered':
      return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
    case 'difficult':
    case 'at_risk':
      return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    case 'learning':
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
    case 'new':
    default:
      return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
  }
}

export function formatPercent(val: number): string {
  return `${Math.round(val)}%`;
}
