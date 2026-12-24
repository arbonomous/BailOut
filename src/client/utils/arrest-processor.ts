/**
 * Utility functions for processing arrest records into bail cases
 */

import { ArrestRecord } from '../types';
import { estimateBail, generatePlaceholderImage } from './helpers';
import { logger } from './logger';

export interface ProcessedBailCase {
  arrestId: string;
  name: string;
  age?: number;
  charges: string;
  location: string;
  bail: number;
  story: string;
  category: 'felony' | 'misdemeanor';
  image: string;
  bookingDate: string;
}

/**
 * Formats a booking date for display, passing through values that
 * aren't parseable as dates (scrapers return inconsistent formats).
 */
const formatBookingDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
};

/**
 * Converts an arrest record to a bail case format
 */
export const processArrestRecord = (record: ArrestRecord): ProcessedBailCase => {
  const category = record.charges.toLowerCase().includes('felony')
    ? 'felony'
    : 'misdemeanor';

  return {
    arrestId: record.id,
    name: record.name,
    age: record.age,
    charges: record.charges,
    location: `${record.county}, ${record.state}`,
    bail: estimateBail(record.charges),
    story: `Arrested on ${formatBookingDate(record.booking_date)}. ${record.charges}.`,
    category,
    image: record.mugshot || generatePlaceholderImage(record.name),
    bookingDate: record.booking_date,
  };
};

/**
 * Processes an array of arrest records into bail cases
 */
export const processArrestRecords = (
  records: ArrestRecord[]
): ProcessedBailCase[] => {
  return records.map(processArrestRecord);
};

/**
 * Handles API response and processes records
 */
export const handleArrestApiResponse = (
  data: {
    success?: boolean;
    records?: ArrestRecord[];
    error?: string;
    provider?: string;
  },
  onSuccess: (cases: ProcessedBailCase[]) => void,
  onError: () => void
): void => {
  logger.info('API Response:', {
    success: data.success,
    recordCount: data.records?.length || 0,
    error: data.error,
    provider: data.provider,
  });

  // Check if we have records (success can be undefined, so check records directly)
  if (data.records && Array.isArray(data.records) && data.records.length > 0) {
    logger.info('Using arrest data from', data.provider || 'unknown');
    const processedCases = processArrestRecords(data.records);
    onSuccess(processedCases);
  } else {
    logger.warn('Arrest API returned no data, using fallback');
    if (data.error) {
      logger.error('API Error:', data.error);
    }
    onError();
  }
};

