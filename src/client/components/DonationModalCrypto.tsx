import { useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { DollarSign, Wallet, Check, X, Loader2 } from 'lucide-react';
import { useBailoutProgram } from '../hooks/useBailoutProgram';
import { useAddDonation } from '../hooks/useBailCases';
import { logger } from '../utils/logger';
import { BailCase } from '../types';

interface DonationModalCryptoProps {
  case: BailCase;
  onClose: () => void;
  onSuccess?: () => void;
}

export const DonationModalCrypto: React.FC<DonationModalCryptoProps> = ({
  case: bailCase,
  onClose,
  onSuccess,
}) => {
  const { connected, publicKey } = useWallet();
  const { connection } = useConnection();
  const { program: bailoutProgram } = useBailoutProgram();
  const { mutate: addDonation } = useAddDonation();

  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [txSignature, setTxSignature] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDonate = async () => {
    if (!connected || !publicKey) {
      setError('Please connect your wallet first');
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (!bailoutProgram) {
      setError('Blockchain program not ready. Try again.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const amountSol = parseFloat(amount);
      // Send the on-chain contribute transaction
      const signature = await bailoutProgram.contribute(bailCase.id, amountSol);

      logger.info('On-chain contribute tx sent:', signature);

      // Wait for confirmation
      await connection.confirmTransaction(signature, 'confirmed');

      logger.info('On-chain contribute confirmed:', signature);

      setTxSignature(signature);

      // Record the donation server-side
      addDonation(
        {
          caseId: bailCase.id,
          amount: amountSol,
          donorName: publicKey.toBase58().slice(0, 8) + '...',
        },
        {
          onSuccess: () => {
            logger.info('Donation recorded server-side');
            if (onSuccess) onSuccess();
          },
          onError: (err) => {
            logger.warn('Failed to record donation server-side (non-fatal):', err);
            if (onSuccess) onSuccess();
          },
        }
      );

      // Auto-close after 3 seconds
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (_err) {
      logger.error('Donation error:', _err);
      setError(_err instanceof Error ? _err.message : 'Donation failed');
    } finally {
      setLoading(false);
    }
  };

  // Success screen
  if (txSignature) {
    const network = import.meta.env.VITE_SOLANA_NETWORK === 'mainnet-beta' ? '' : '?cluster=devnet';

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-md w-full">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <Check className="text-green-600" size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Donation Successful! 🎉</h3>
            <p className="text-gray-600 mb-4">
              Thank you for supporting {bailCase.name}!
            </p>
            <div className="bg-gray-50 p-3 rounded mb-4 text-sm">
              <p className="font-semibold mb-1">Transaction:</p>
              <a
                href={`https://explorer.solana.com/tx/${txSignature}${network}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline break-all"
              >
                {txSignature.slice(0, 8)}...{txSignature.slice(-8)}
              </a>
            </div>
            <button
              onClick={onClose}
              className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Donation form
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Support {bailCase.name}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        {!connected ? (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-4">
              Connect your Solana wallet to contribute with crypto
            </p>
            <WalletMultiButton className="!bg-purple-600 hover:!bg-purple-700 !w-full !justify-center" />
            <p className="text-xs text-gray-500 mt-2 text-center">
              Supports Phantom, Solflare, and other Solana wallets
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 p-3 bg-blue-50 rounded">
              <p className="font-semibold text-blue-600">Bail Goal: {bailCase.bail} SOL</p>
              <p className="text-sm text-gray-600">Raised: {bailCase.raised} SOL</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">Amount (SOL)</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">
                <Wallet size={20} />
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  step="0.1"
                  min="0"
                  className="w-full pl-12 pr-3 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                />
              </div>
              <div className="flex gap-2 mt-2">
                {[0.1, 0.5, 1, 2].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setAmount(amt.toString())}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded text-sm font-semibold transition"
                  >
                    {amt} SOL
                  </button>
                ))}
              </div>
            </div>

            {amount && parseFloat(amount) > 0 && (
              <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
                <div className="flex justify-between mb-1">
                  <span>Your contribution:</span>
                  <span className="font-semibold">{amount} SOL</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Goes directly to the on-chain campaign escrow
                </p>
              </div>
            )}

            <button
              onClick={handleDonate}
              disabled={loading || !amount || parseFloat(amount) <= 0}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-3 rounded-lg font-bold transition mb-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" size={20} />
                  Processing on-chain...
                </>
              ) : (
                <>
                  <DollarSign size={20} />
                  Contribute Now
                </>
              )}
            </button>

            <p className="text-xs text-gray-500 text-center mt-2">
              Transaction will be confirmed on Solana blockchain
            </p>
          </>
        )}

        <button
          onClick={onClose}
          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold transition mt-2"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
