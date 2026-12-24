/**
 * Social sharing utilities
 */

import { BailCase } from '../types';
import { getShareUrl } from './helpers';
import { logger } from './logger';

const createShareText = (bailCase: BailCase): string => {
  return `Help ${bailCase.name} - ${bailCase.charges}. $${bailCase.raised.toFixed(0)} of $${bailCase.bail} raised.`;
};

export const shareToTwitter = (bailCase: BailCase): void => {
  const url = getShareUrl(bailCase.id);
  const text = createShareText(bailCase);
  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`);
};

export const shareToFacebook = (bailCase: BailCase): void => {
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getShareUrl(bailCase.id))}`);
};

export const shareToWhatsApp = (bailCase: BailCase): void => {
  const url = getShareUrl(bailCase.id);
  const text = createShareText(bailCase);
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`);
};

export const copyToClipboard = async (bailCase: BailCase): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(getShareUrl(bailCase.id));
    return true;
  } catch (error) {
    logger.error('Failed to copy to clipboard:', error);
    return false;
  }
};

