# 🔧 Solana Implementation Guide - BailOut

## Quick Start: Solana Integration

This guide provides step-by-step instructions to integrate Solana blockchain into BailOut.

---

## 📦 Prerequisites

### Install Required Tools

```bash
# Install Rust (for Solana program development)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Install Anchor (Solana framework)
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest

# Verify installations
solana --version
anchor --version
```

### Set Up Solana Wallet

```bash
# Create a new keypair for development
solana-keygen new --outfile ~/.config/solana/devnet.json

# Set to devnet for testing
solana config set --url devnet

# Airdrop SOL for testing
solana airdrop 2

# Check balance
solana balance
```

---

## 🏗️ Project Structure

```
bailout/
├── programs/                    # Solana programs (Rust)
│   └── bailout/
│       ├── Cargo.toml
│       └── src/
│           └── lib.rs          # Main program logic
├── tests/                      # Anchor tests
│   └── bailout.ts
├── migrations/
│   └── deploy.ts
├── Anchor.toml                 # Anchor configuration
├── src/
│   ├── client/
│   │   ├── components/
│   │   │   ├── WalletProvider.tsx
│   │   │   ├── DonationModalCrypto.tsx
│   │   │   └── CampaignCard.tsx
│   │   └── hooks/
│   │       ├── useSolana.ts
│   │       └── useCampaign.ts
│   └── server/
│       └── rpc/
│           └── solana.ts       # Solana RPC integration
└── idl/                        # Generated IDL files
    └── bailout.json
```

---

## 🚀 Step 1: Initialize Anchor Project

```bash
# Navigate to project root
cd /Users/illfaded2022/Desktop/WORKSPACE/bailout

# Initialize Anchor project
anchor init bailout-program --javascript

# This creates:
# - programs/bailout-program/
# - tests/
# - Anchor.toml
```

---

## 📝 Step 2: Smart Contract Development

### File: `programs/bailout/src/lib.rs`

```rust
use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("YOUR_PROGRAM_ID_HERE"); // Will be generated on first build

#[program]
pub mod bailout {
    use super::*;

    /// Create a new bail campaign
    pub fn create_campaign(
        ctx: Context<CreateCampaign>,
        case_id: String,
        target_amount: u64,
        beneficiary: Pubkey,
        deadline: i64,
    ) -> Result<()> {
        let campaign = &mut ctx.accounts.campaign;
        let clock = Clock::get()?;

        require!(
            deadline > clock.unix_timestamp,
            ErrorCode::InvalidDeadline
        );

        campaign.authority = ctx.accounts.authority.key();
        campaign.case_id = case_id;
        campaign.target_amount = target_amount;
        campaign.raised_amount = 0;
        campaign.beneficiary = beneficiary;
        campaign.platform_fee_bps = 500; // 5%
        campaign.status = CampaignStatus::Active;
        campaign.created_at = clock.unix_timestamp;
        campaign.deadline = deadline;
        campaign.bump = ctx.bumps.campaign;

        msg!("Campaign created: {}", campaign.case_id);
        Ok(())
    }

    /// Contribute SOL to a campaign
    pub fn contribute(
        ctx: Context<Contribute>,
        amount: u64,
    ) -> Result<()> {
        let campaign = &mut ctx.accounts.campaign;
        
        require!(
            campaign.status == CampaignStatus::Active,
            ErrorCode::CampaignNotActive
        );

        let clock = Clock::get()?;
        require!(
            clock.unix_timestamp < campaign.deadline,
            ErrorCode::CampaignExpired
        );

        // Transfer SOL from donor to campaign escrow
        let cpi_context = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            anchor_lang::system_program::Transfer {
                from: ctx.accounts.donor.to_account_info(),
                to: ctx.accounts.campaign_escrow.to_account_info(),
            },
        );
        anchor_lang::system_program::transfer(cpi_context, amount)?;

        // Update campaign
        campaign.raised_amount += amount;

        // Check if target reached
        if campaign.raised_amount >= campaign.target_amount {
            campaign.status = CampaignStatus::Funded;
        }

        msg!(
            "Contribution received: {} lamports. Total: {}",
            amount,
            campaign.raised_amount
        );

        Ok(())
    }

    /// Release funds to beneficiary (bail bond service)
    pub fn release_funds(
        ctx: Context<ReleaseFunds>,
    ) -> Result<()> {
        let campaign = &ctx.accounts.campaign;

        require!(
            campaign.status == CampaignStatus::Funded,
            ErrorCode::CampaignNotFunded
        );

        let raised = campaign.raised_amount;
        let fee_amount = (raised as u128)
            .checked_mul(campaign.platform_fee_bps as u128)
            .unwrap()
            .checked_div(10000)
            .unwrap() as u64;
        let net_amount = raised - fee_amount;

        // Transfer net amount to beneficiary
        **ctx.accounts.campaign_escrow.to_account_info().try_borrow_mut_lamports()? -= net_amount;
        **ctx.accounts.beneficiary.try_borrow_mut_lamports()? += net_amount;

        // Transfer fee to platform treasury
        **ctx.accounts.campaign_escrow.to_account_info().try_borrow_mut_lamports()? -= fee_amount;
        **ctx.accounts.platform_treasury.try_borrow_mut_lamports()? += fee_amount;

        // Update campaign status
        let campaign = &mut ctx.accounts.campaign;
        campaign.status = CampaignStatus::Released;

        msg!(
            "Funds released: {} to beneficiary, {} platform fee",
            net_amount,
            fee_amount
        );

        Ok(())
    }

    /// Refund campaign (fraud/failure)
    pub fn refund_campaign(
        ctx: Context<RefundCampaign>,
    ) -> Result<()> {
        let campaign = &mut ctx.accounts.campaign;

        require!(
            campaign.status == CampaignStatus::Active || campaign.status == CampaignStatus::Funded,
            ErrorCode::InvalidCampaignStatus
        );

        // Mark as refunded (actual refund distribution handled off-chain)
        campaign.status = CampaignStatus::Refunded;

        msg!("Campaign marked for refund: {}", campaign.case_id);
        Ok(())
    }
}

// Account structures
#[derive(Accounts)]
#[instruction(case_id: String)]
pub struct CreateCampaign<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Campaign::INIT_SPACE,
        seeds = [b"campaign", case_id.as_bytes()],
        bump
    )]
    pub campaign: Account<'info, Campaign>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Contribute<'info> {
    #[account(mut)]
    pub campaign: Account<'info, Campaign>,

    /// CHECK: Campaign escrow PDA
    #[account(
        mut,
        seeds = [b"escrow", campaign.key().as_ref()],
        bump
    )]
    pub campaign_escrow: AccountInfo<'info>,

    #[account(mut)]
    pub donor: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ReleaseFunds<'info> {
    #[account(mut)]
    pub campaign: Account<'info, Campaign>,

    /// CHECK: Campaign escrow PDA
    #[account(
        mut,
        seeds = [b"escrow", campaign.key().as_ref()],
        bump
    )]
    pub campaign_escrow: AccountInfo<'info>,

    /// CHECK: Beneficiary wallet
    #[account(mut)]
    pub beneficiary: AccountInfo<'info>,

    /// CHECK: Platform treasury
    #[account(mut)]
    pub platform_treasury: AccountInfo<'info>,

    #[account(mut)]
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct RefundCampaign<'info> {
    #[account(mut)]
    pub campaign: Account<'info, Campaign>,

    #[account(mut)]
    pub authority: Signer<'info>,
}

// Campaign account
#[account]
#[derive(InitSpace)]
pub struct Campaign {
    pub authority: Pubkey,
    #[max_len(50)]
    pub case_id: String,
    pub target_amount: u64,
    pub raised_amount: u64,
    pub beneficiary: Pubkey,
    pub platform_fee_bps: u16,
    pub status: CampaignStatus,
    pub created_at: i64,
    pub deadline: i64,
    pub bump: u8,
}

// Campaign status enum
#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum CampaignStatus {
    Active,
    Funded,
    Released,
    Refunded,
}

// Error codes
#[error_code]
pub enum ErrorCode {
    #[msg("Campaign deadline must be in the future")]
    InvalidDeadline,
    #[msg("Campaign is not active")]
    CampaignNotActive,
    #[msg("Campaign has expired")]
    CampaignExpired,
    #[msg("Campaign is not fully funded")]
    CampaignNotFunded,
    #[msg("Invalid campaign status for this operation")]
    InvalidCampaignStatus,
}
```

### Build and Deploy

```bash
# Build the program
anchor build

# Get program ID
solana address -k target/deploy/bailout-keypair.json

# Update declare_id! in lib.rs with the program ID

# Deploy to devnet
anchor deploy

# Test
anchor test
```

---

## 🎨 Step 3: Frontend Integration

### Install Dependencies

```bash
npm install --save \
  @solana/web3.js \
  @solana/wallet-adapter-base \
  @solana/wallet-adapter-react \
  @solana/wallet-adapter-react-ui \
  @solana/wallet-adapter-wallets \
  @coral-xyz/anchor \
  @solana/spl-token
```

### File: `src/client/components/WalletProvider.tsx`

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

### File: `src/client/hooks/useCampaign.ts`

```typescript
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import { Program, AnchorProvider, web3, BN } from '@coral-xyz/anchor';
import { useMutation, useQuery } from '@tanstack/react-query';
import idl from '../../../idl/bailout.json';

const PROGRAM_ID = new PublicKey('YOUR_PROGRAM_ID_HERE');

export function useCampaign() {
  const { connection } = useConnection();
  const wallet = useWallet();

  const getProvider = () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }
    return new AnchorProvider(
      connection,
      wallet as any,
      { commitment: 'confirmed' }
    );
  };

  const getProgram = () => {
    const provider = getProvider();
    return new Program(idl as any, PROGRAM_ID, provider);
  };

  // Create campaign
  const createCampaign = useMutation({
    mutationFn: async ({
      caseId,
      targetAmount,
      beneficiary,
      deadline,
    }: {
      caseId: string;
      targetAmount: number;
      beneficiary: string;
      deadline: number;
    }) => {
      const program = getProgram();
      
      const [campaignPda] = PublicKey.findProgramAddressSync(
        [Buffer.from('campaign'), Buffer.from(caseId)],
        program.programId
      );

      const tx = await program.methods
        .createCampaign(
          caseId,
          new BN(targetAmount * web3.LAMPORTS_PER_SOL),
          new PublicKey(beneficiary),
          new BN(deadline)
        )
        .accounts({
          campaign: campaignPda,
          authority: wallet.publicKey!,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      return { signature: tx, campaignPda: campaignPda.toString() };
    },
  });

  // Contribute to campaign
  const contribute = useMutation({
    mutationFn: async ({
      campaignPda,
      amount,
    }: {
      campaignPda: string;
      amount: number;
    }) => {
      const program = getProgram();
      const campaignKey = new PublicKey(campaignPda);

      const [escrowPda] = PublicKey.findProgramAddressSync(
        [Buffer.from('escrow'), campaignKey.toBuffer()],
        program.programId
      );

      const tx = await program.methods
        .contribute(new BN(amount * web3.LAMPORTS_PER_SOL))
        .accounts({
          campaign: campaignKey,
          campaignEscrow: escrowPda,
          donor: wallet.publicKey!,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      return { signature: tx };
    },
  });

  // Get campaign data
  const getCampaign = async (campaignPda: string) => {
    const program = getProgram();
    const campaign = await program.account.campaign.fetch(new PublicKey(campaignPda));
    return campaign;
  };

  return {
    createCampaign,
    contribute,
    getCampaign,
  };
}
```

### File: `src/client/components/DonationModalCrypto.tsx`

```typescript
import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { DollarSign, Wallet } from 'lucide-react';
import { useCampaign } from '../hooks/useCampaign';

interface DonationModalCryptoProps {
  case: any;
  onClose: () => void;
}

export const DonationModalCrypto: React.FC<DonationModalCryptoProps> = ({ case: bailCase, onClose }) => {
  const { connected, publicKey } = useWallet();
  const { contribute } = useCampaign();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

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
      const result = await contribute.mutateAsync({
        campaignPda: bailCase.campaignPda,
        amount: parseFloat(amount),
      });

      alert(`Success! Transaction: ${result.signature}`);
      onClose();
    } catch (error) {
      console.error('Donation error:', error);
      alert('Donation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 className="text-xl font-bold mb-4">Support {bailCase.name}</h3>

        {!connected ? (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-4">
              Connect your Solana wallet to contribute
            </p>
            <WalletMultiButton className="!bg-purple-600 hover:!bg-purple-700" />
          </div>
        ) : (
          <>
            <div className="mb-4 p-3 bg-blue-50 rounded">
              <p className="text-sm text-gray-700 mb-2">{bailCase.story}</p>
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
                  className="w-full pl-12 pr-3 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                />
              </div>
              <div className="flex gap-2 mt-2">
                {[0.5, 1, 2, 5].map((amt) => (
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

            <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
              <div className="flex justify-between mb-1">
                <span>Your contribution:</span>
                <span className="font-semibold">{amount || '0'} SOL</span>
              </div>
              <div className="flex justify-between mb-1">
                <span>Platform fee (5%):</span>
                <span className="font-semibold">
                  {amount ? (parseFloat(amount) * 0.05).toFixed(2) : '0'} SOL
                </span>
              </div>
              <div className="flex justify-between border-t pt-1 mt-1">
                <span className="font-bold">To {bailCase.name}:</span>
                <span className="font-bold text-green-600">
                  {amount ? (parseFloat(amount) * 0.95).toFixed(2) : '0'} SOL
                </span>
              </div>
            </div>

            <button
              onClick={handleDonate}
              disabled={loading || !amount}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-3 rounded-lg font-bold transition mb-2 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Contribute Now'}
            </button>
          </>
        )}

        <button
          onClick={onClose}
          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold transition"
        >
          Close
        </button>
      </div>
    </div>
  );
};
```

---

## 🔄 Step 4: Update Main App

### File: `src/client/main.tsx`

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './rpc-client';
import { SolanaWalletProvider } from './components/WalletProvider';
import App from './app';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SolanaWalletProvider>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </SolanaWalletProvider>
  </React.StrictMode>
);
```

---

## 🧪 Step 5: Testing

### Test File: `tests/bailout.ts`

```typescript
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Bailout } from "../target/types/bailout";
import { assert } from "chai";

describe("bailout", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Bailout as Program<Bailout>;

  it("Creates a campaign", async () => {
    const caseId = "test-case-1";
    const targetAmount = new anchor.BN(5 * anchor.web3.LAMPORTS_PER_SOL);
    const beneficiary = anchor.web3.Keypair.generate().publicKey;
    const deadline = Math.floor(Date.now() / 1000) + 86400; // 24 hours

    const [campaignPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), Buffer.from(caseId)],
      program.programId
    );

    await program.methods
      .createCampaign(caseId, targetAmount, beneficiary, new anchor.BN(deadline))
      .accounts({
        campaign: campaignPda,
        authority: provider.wallet.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const campaign = await program.account.campaign.fetch(campaignPda);
    assert.equal(campaign.caseId, caseId);
    assert.equal(campaign.targetAmount.toString(), targetAmount.toString());
  });

  it("Accepts contributions", async () => {
    const caseId = "test-case-2";
    const targetAmount = new anchor.BN(5 * anchor.web3.LAMPORTS_PER_SOL);
    const contributionAmount = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL);

    // Create campaign first
    // ... (similar to above)

    // Contribute
    const [escrowPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("escrow"), campaignPda.toBuffer()],
      program.programId
    );

    await program.methods
      .contribute(contributionAmount)
      .accounts({
        campaign: campaignPda,
        campaignEscrow: escrowPda,
        donor: provider.wallet.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const campaign = await program.account.campaign.fetch(campaignPda);
    assert.equal(campaign.raisedAmount.toString(), contributionAmount.toString());
  });
});
```

Run tests:

```bash
anchor test
```

---

## 🚀 Deployment Checklist

### Devnet Testing

- [ ] Deploy program to devnet
- [ ] Test campaign creation
- [ ] Test contributions
- [ ] Test fund release
- [ ] Test refunds
- [ ] Frontend integration testing
- [ ] Wallet connection testing

### Mainnet Preparation

- [ ] Security audit (recommended: OtterSec, Neodyme)
- [ ] Bug bounty program
- [ ] Update RPC endpoint to mainnet
- [ ] Set up monitoring (Helius, QuickNode)
- [ ] Prepare deployment wallet with SOL
- [ ] Deploy to mainnet-beta

### Post-Launch

- [ ] Monitor transactions
- [ ] Set up alerts for errors
- [ ] Community support channels
- [ ] Documentation updates
- [ ] Marketing campaign

---

## 💡 Pro Tips

1. **Use Helius or QuickNode** for reliable RPC nodes (free tier available)
2. **Implement transaction retries** - Solana can be congested
3. **Add transaction confirmation UI** - show pending/confirmed states
4. **Cache campaign data** - reduce RPC calls
5. **Add error handling** - wallet rejections, insufficient funds, etc.
6. **Test on devnet extensively** - mainnet SOL is real money!
7. **Monitor program logs** - use Solana Explorer for debugging

---

## 📚 Resources

- **Anchor Book**: <https://book.anchor-lang.com>
- **Solana Cookbook**: <https://solanacookbook.com>
- **Wallet Adapter**: <https://github.com/solana-labs/wallet-adapter>
- **Helius RPC**: <https://helius.dev>
- **Solana Explorer**: <https://explorer.solana.com>

---

*Ready to build the future of bail assistance on Solana!* 🚀
