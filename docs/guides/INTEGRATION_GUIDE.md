# 🔄 Integrating Solana Into Your Existing Frontend

## Overview

Your current app already has:

- ✅ Beautiful TikTok-style feed
- ✅ Donation modal
- ✅ Real-time updates
- ✅ Comments and likes
- ✅ Arrest data integration

We just need to add:

- 🔧 Solana wallet connection
- 🔧 Blockchain donation flow
- 🔧 Transaction confirmations

**Estimated time: 4-6 hours of coding**

---

## 📦 Step 1: Install Dependencies (5 minutes)

```bash
npm install --save \
  @solana/web3.js \
  @solana/wallet-adapter-base \
  @solana/wallet-adapter-react \
  @solana/wallet-adapter-react-ui \
  @solana/wallet-adapter-wallets \
  @coral-xyz/anchor
```

---

## 🎨 Step 2: Add Wallet Provider (10 minutes)

### Create: `src/client/components/WalletProvider.tsx`

```typescript
import React, { FC, useMemo } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

export const SolanaWalletProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
  // Use devnet for testing, mainnet-beta for production
  const network = WalletAdapterNetwork.Devnet;
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);

  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          {children}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};
```

---

## 🔧 Step 3: Update Main Entry Point (5 minutes)

### Modify: `src/client/main.tsx`

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './rpc-client';
import { SolanaWalletProvider } from './components/WalletProvider'; // NEW
import App from './app';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SolanaWalletProvider> {/* NEW: Wrap with wallet provider */}
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </SolanaWalletProvider>
  </React.StrictMode>
);
```

---

## 💰 Step 4: Create Crypto Donation Modal (30 minutes)

### Create: `src/client/components/DonationModalCrypto.tsx`

```typescript
import React, { useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import { DollarSign, Wallet, Check, X } from 'lucide-react';

interface DonationModalCryptoProps {
  case: any;
  onClose: () => void;
  onSuccess?: () => void;
}

export const DonationModalCrypto: React.FC<DonationModalCryptoProps> = ({ 
  case: bailCase, 
  onClose,
  onSuccess 
}) => {
  const { connected, publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [txSignature, setTxSignature] = useState<string | null>(null);

  // For now, we'll send directly to a treasury wallet
  // Later, this will be replaced with smart contract interaction
  const TREASURY_WALLET = new PublicKey('YOUR_TREASURY_WALLET_HERE'); // TODO: Replace

  const handleDonate = async () => {
    if (!connected || !publicKey) {
      alert('Please connect your wallet first');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      // Create transaction
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: TREASURY_WALLET,
          lamports: parseFloat(amount) * LAMPORTS_PER_SOL,
        })
      );

      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Wait for confirmation
      await connection.confirmTransaction(signature, 'confirmed');
      
      setTxSignature(signature);
      
      // TODO: Call backend to record donation
      // await recordDonation(bailCase.id, amount, signature);
      
      if (onSuccess) onSuccess();
      
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (error) {
      console.error('Donation error:', error);
      alert(`Donation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  if (txSignature) {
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
                href={`https://explorer.solana.com/tx/${txSignature}?cluster=devnet`}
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Support {bailCase.name}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {!connected ? (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-4">
              Connect your Solana wallet to contribute
            </p>
            <WalletMultiButton className="!bg-purple-600 hover:!bg-purple-700 !w-full !justify-center" />
          </div>
        ) : (
          <>
            <div className="mb-4 p-3 bg-blue-50 rounded">
              {bailCase.story && (
                <p className="text-sm text-gray-700 mb-2">{bailCase.story}</p>
              )}
              <p className="font-semibold text-blue-600">Bail: {bailCase.bail} SOL</p>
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
                <div className="flex justify-between mb-1">
                  <span>Platform fee (0%):</span>
                  <span className="font-semibold">0 SOL</span>
                </div>
                <div className="flex justify-between border-t pt-1 mt-1">
                  <span className="font-bold">To {bailCase.name}:</span>
                  <span className="font-bold text-green-600">{amount} SOL</span>
                </div>
              </div>
            )}

            <button
              onClick={handleDonate}
              disabled={loading || !amount || parseFloat(amount) <= 0}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-3 rounded-lg font-bold transition mb-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Contribute Now'}
            </button>
          </>
        )}

        <button
          onClick={onClose}
          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
```

---

## 🔄 Step 5: Update App.tsx to Use Crypto Modal (15 minutes)

### Modify: `src/client/app.tsx`

Add this import at the top:

```typescript
import { DonationModalCrypto } from './components/DonationModalCrypto';
```

Replace the existing donation modal section (around line 654-726) with:

```typescript
{/* Donation Modal - Crypto Version */}
{showDonationModal && (
  <DonationModalCrypto
    case={showDonationModal}
    onClose={() => {
      setShowDonationModal(null);
      setDonationAmount('');
    }}
    onSuccess={() => {
      // Refetch cases to show updated amounts
      reactQueryClient.invalidateQueries();
    }}
  />
)}
```

---

## 🎨 Step 6: Add Wallet Button to Header (10 minutes)

### Modify: `src/client/app.tsx`

Add import:

```typescript
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
```

Update the header section (around line 355-358):

```typescript
{/* Header */}
<div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 shadow-lg">
  <div className="flex justify-between items-center">
    <div>
      <h1 className="text-2xl font-bold">BailOut</h1>
      <p className="text-sm text-blue-100 mt-1">Real-time bail assistance platform</p>
    </div>
    <WalletMultiButton className="!bg-white !text-purple-600 hover:!bg-gray-100" />
  </div>
</div>
```

---

## 🎯 Step 7: Test Your Integration (20 minutes)

### 1. Install Phantom Wallet

- Go to <https://phantom.app>
- Install browser extension
- Create wallet
- Switch to Devnet in settings

### 2. Get Test SOL

```bash
# In terminal
solana config set --url devnet
solana airdrop 2
```

Or use Phantom's built-in faucet

### 3. Run Your App

```bash
npm run dev
```

### 4. Test Flow

1. Open <http://localhost:5173>
2. Click wallet button in header
3. Connect Phantom wallet
4. Click "Contribute Now" on any case
5. Enter amount (e.g., 0.1 SOL)
6. Click "Contribute Now"
7. Approve transaction in Phantom
8. See success message with transaction link

---

## 🚀 What's Working Now

After these changes:

- ✅ Users can connect Solana wallets
- ✅ Users can donate SOL directly
- ✅ Transactions go to blockchain
- ✅ Transaction confirmations shown
- ✅ Links to Solana Explorer

---

## 🔜 What's Next (Optional Enhancements)

### Phase 2: Smart Contract Integration

- Deploy actual smart contract
- Replace direct transfers with contract calls
- Add escrow functionality
- Track donations on-chain

### Phase 3: Backend Sync

- Listen for blockchain events
- Update local database from blockchain
- Show real-time donation updates
- Track campaign progress

### Phase 4: USDC Support

- Add token selection (SOL/USDC)
- Handle SPL token transfers
- Show USD equivalent

---

## 📝 Configuration Notes

### Environment Variables

Create `.env` file:

```env
# Solana Configuration
VITE_SOLANA_NETWORK=devnet  # or mainnet-beta
VITE_TREASURY_WALLET=YOUR_WALLET_ADDRESS_HERE

# RPC Endpoint (optional, defaults to public)
VITE_SOLANA_RPC_URL=https://api.devnet.solana.com
```

### Update WalletProvider to use env

```typescript
const network = import.meta.env.VITE_SOLANA_NETWORK === 'mainnet-beta' 
  ? WalletAdapterNetwork.Mainnet 
  : WalletAdapterNetwork.Devnet;

const endpoint = import.meta.env.VITE_SOLANA_RPC_URL || clusterApiUrl(network);
```

---

## 🐛 Troubleshooting

### "Wallet not connected"

- Make sure Phantom is installed
- Check wallet is unlocked
- Try refreshing page

### "Transaction failed"

- Check you have enough SOL for transaction + fees
- Make sure you're on devnet
- Check wallet is on correct network

### "Module not found"

- Run `npm install` again
- Clear node_modules and reinstall
- Check all imports are correct

### Styling issues

- Make sure wallet adapter CSS is imported
- Check Tailwind is processing the new files
- Restart dev server

---

## ✅ Checklist

- [ ] Install Solana dependencies
- [ ] Create WalletProvider component
- [ ] Update main.tsx with provider
- [ ] Create DonationModalCrypto component
- [ ] Update app.tsx to use crypto modal
- [ ] Add wallet button to header
- [ ] Install Phantom wallet
- [ ] Get test SOL
- [ ] Test donation flow
- [ ] Verify transaction on explorer

---

## 🎉 You're Done

Your existing beautiful frontend now has:

- ✅ Solana wallet integration
- ✅ Crypto donation flow
- ✅ Transaction confirmations
- ✅ Blockchain transparency

**Next step**: Deploy smart contract and integrate it!

---

*Estimated total time: 2-3 hours*
*Difficulty: Intermediate*
*Cost: $0 (just testing on devnet)*
