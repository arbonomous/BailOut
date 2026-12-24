/**
 * Application-wide constants
 */

export const APP_CONFIG = {
  NAME: 'BailOut',
  DESCRIPTION: 'Real-time bail assistance platform',
  VERSION: '0.0.0',
} as const;

export const SOLANA_CONFIG = {
  DEFAULT_NETWORK: 'devnet',
  NETWORKS: {
    DEVNET: 'devnet',
    MAINNET: 'mainnet-beta',
  },
  DEFAULT_TREASURY_WALLET: 'HXtBm8XZbxaTt41uqaKhwUAa6Z1aPyvJdsZVENiWsetg',
} as const;

export const BAIL_ESTIMATES = {
  FELONY: { min: 5000, max: 10000 },
  DUI: { min: 1000, max: 3000 },
  WARRANT: { min: 1000, max: 4000 },
  DEFAULT: { min: 250, max: 1750 },
} as const;

export const DONATION_QUICK_AMOUNTS = [0.1, 0.5, 1, 2] as const;

export const TRENDING_THRESHOLDS = {
  LIKES: 10,
  SUPPORTERS: 15,
} as const;

export const EXPLORER_URLS = {
  DEVNET: 'https://explorer.solana.com/tx',
  MAINNET: 'https://explorer.solana.com/tx',
} as const;

