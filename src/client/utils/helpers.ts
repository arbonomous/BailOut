/**
 * Utility helper functions
 */

import { BAIL_ESTIMATES } from '../constants';

/**
 * Format time ago string from date
 */
export const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  return `${diffDays} days ago`;
};

/**
 * Generate placeholder image SVG from name initials
 */
export const generatePlaceholderImage = (name: string): string => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23ddd' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='0.3em' fill='%23666' font-size='20'%3E${initials}%3C/text%3E%3C/svg%3E`;
};

/**
 * Estimate bail amount based on charges
 */
export const estimateBail = (charges: string): number => {
  const lower = charges.toLowerCase();
  
  if (lower.includes('felony') || lower.includes('assault') || lower.includes('weapon')) {
    return Math.floor(
      Math.random() * (BAIL_ESTIMATES.FELONY.max - BAIL_ESTIMATES.FELONY.min) +
        BAIL_ESTIMATES.FELONY.min
    );
  }
  
  if (lower.includes('dui') || lower.includes('dwi')) {
    return Math.floor(
      Math.random() * (BAIL_ESTIMATES.DUI.max - BAIL_ESTIMATES.DUI.min) +
        BAIL_ESTIMATES.DUI.min
    );
  }
  
  if (lower.includes('warrant') || lower.includes('failure to appear')) {
    return Math.floor(
      Math.random() * (BAIL_ESTIMATES.WARRANT.max - BAIL_ESTIMATES.WARRANT.min) +
        BAIL_ESTIMATES.WARRANT.min
    );
  }
  
  return Math.floor(
    Math.random() * (BAIL_ESTIMATES.DEFAULT.max - BAIL_ESTIMATES.DEFAULT.min) +
      BAIL_ESTIMATES.DEFAULT.min
  );
};

/**
 * Calculate funding progress percentage
 */
export const calculateProgress = (raised: number, bail: number): number => {
  return Math.min((raised / bail) * 100, 100);
};

/**
 * Generate share URL for a case
 */
export const getShareUrl = (caseId: string): string => {
  return `${window.location.origin}/?case=${caseId}`;
};

/**
 * Format currency amount
 */
export const formatCurrency = (amount: number): string => {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

