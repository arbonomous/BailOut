/**
 * Shared TypeScript types for the client application
 */

export interface BailCase {
  id: string;
  arrestId: string;
  name: string;
  age?: number;
  charges: string;
  location: string;
  arrestTime: string;
  bail: number;
  raised: number;
  supporters: number;
  story?: string;
  likes: number;
  trending: boolean;
  category?: string;
  image?: string;
  fullyFunded: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  caseId: string;
  author: string;
  text: string;
  time?: string;
  createdAt: string;
}

export interface Donation {
  id: string;
  caseId: string;
  amount: number;
  netAmount: number;
  donorName?: string;
  createdAt: string;
}

export interface PlatformStats {
  totalRaised: number;
  peopleBailed: number;
  activeSupport: number;
}

export interface ArrestRecord {
  id: string;
  name: string;
  age?: number;
  charges: string;
  county: string;
  state: string;
  booking_date: string;
  mugshot?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  records?: T[];
  error?: string;
  provider?: string;
}

export type FilterType = 'all' | 'trending' | 'needsHelp' | 'fullyFunded';

