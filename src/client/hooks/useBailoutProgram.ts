/**
 * Hook for interacting with BailOut smart contract
 */

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { useMemo } from 'react';
import { BailoutProgram } from '../lib/solana-program';
import { Wallet } from '@coral-xyz/anchor';
import { logger } from '../utils/logger';

export const useBailoutProgram = () => {
  const { connection } = useConnection();
  const wallet = useWallet();

  const program = useMemo(() => {
    if (!wallet.publicKey || !wallet.signTransaction || !wallet.signAllTransactions) {
      return null;
    }

    const anchorWallet = {
      publicKey: wallet.publicKey,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      signTransaction: wallet.signTransaction as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      signAllTransactions: wallet.signAllTransactions as any,
    };

    try {
      return new BailoutProgram(connection, anchorWallet);
    } catch (error) {
      logger.error('Failed to initialize BailoutProgram:', error);
      return null;
    }
  }, [connection, wallet.publicKey, wallet.signTransaction, wallet.signAllTransactions]);

  const isReady = program !== null && wallet.connected;
  return {
    program,
    isReady,
    connected: wallet.connected,
    publicKey: wallet.publicKey,
  } as any;
};

