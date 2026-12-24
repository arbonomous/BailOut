# 🚀 BailOut Quick Reference - Solana Edition

## Essential Commands

### Solana CLI

```bash
# Check Solana version
solana --version

# Check current config
solana config get

# Switch to devnet
solana config set --url devnet

# Switch to mainnet
solana config set --url mainnet-beta

# Check wallet balance
solana balance

# Airdrop SOL (devnet only)
solana airdrop 2

# Check transaction
solana confirm <SIGNATURE>
```

### Anchor Commands

```bash
# Build program
anchor build

# Run tests
anchor test

# Deploy to configured cluster
anchor deploy

# Get program ID
solana address -k target/deploy/bailout-keypair.json

# Clean build artifacts
anchor clean
```

### NPM Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Type check
npm run check:types

# Lint
npm run lint
```

---

## Key Concepts

### Program Derived Addresses (PDAs)

```typescript
// Campaign PDA
const [campaignPda, bump] = PublicKey.findProgramAddressSync(
  [Buffer.from('campaign'), Buffer.from(caseId)],
  programId
);

// Escrow PDA
const [escrowPda, bump] = PublicKey.findProgramAddressSync(
  [Buffer.from('escrow'), campaignPda.toBuffer()],
  programId
);
```

### Lamports Conversion

```typescript
// SOL to lamports
const lamports = solAmount * web3.LAMPORTS_PER_SOL;

// Lamports to SOL
const sol = lamports / web3.LAMPORTS_PER_SOL;

// Example: 1 SOL = 1,000,000,000 lamports
```

### Transaction Confirmation

```typescript
// Send transaction
const signature = await program.methods
  .contribute(amount)
  .accounts({...})
  .rpc();

// Wait for confirmation
await connection.confirmTransaction(signature, 'confirmed');

// Get transaction details
const tx = await connection.getTransaction(signature);
```

---

## Smart Contract Architecture

### Account Structure

```
Campaign Account
├── authority: Pubkey          // Admin who created campaign
├── case_id: String            // Unique identifier
├── target_amount: u64         // Goal in lamports
├── raised_amount: u64         // Current amount raised
├── beneficiary: Pubkey        // Bail bond service wallet
├── platform_fee_bps: u16      // Fee in basis points (500 = 5%)
├── status: CampaignStatus     // Active/Funded/Released/Refunded
├── created_at: i64            // Unix timestamp
├── deadline: i64              // Unix timestamp
└── bump: u8                   // PDA bump seed
```

### Campaign Lifecycle

```
1. CREATE → Active
2. CONTRIBUTE → Active (until target reached)
3. TARGET REACHED → Funded
4. RELEASE FUNDS → Released
   OR
5. REFUND → Refunded
```

---

## Frontend Integration Patterns

### Wallet Connection

```typescript
import { useWallet } from '@solana/wallet-adapter-react';

const { connected, publicKey, signTransaction } = useWallet();

if (!connected) {
  return <WalletMultiButton />;
}
```

### Making Transactions

```typescript
const { connection } = useConnection();
const wallet = useWallet();

const tx = await program.methods
  .contribute(new BN(amount))
  .accounts({
    campaign: campaignPda,
    donor: wallet.publicKey,
    // ... other accounts
  })
  .rpc();
```

### Fetching On-Chain Data

```typescript
// Get campaign data
const campaign = await program.account.campaign.fetch(campaignPda);

// Get multiple campaigns
const campaigns = await program.account.campaign.all();

// Subscribe to account changes
const subscriptionId = connection.onAccountChange(
  campaignPda,
  (accountInfo) => {
    // Handle update
  }
);
```

---

## Common Errors & Solutions

### Error: "Insufficient funds"

**Solution**: Ensure donor wallet has enough SOL for transaction + fees

### Error: "Account not found"

**Solution**: Campaign PDA may not exist, check if campaign was created

### Error: "Invalid signer"

**Solution**: Ensure wallet is connected and has signing permissions

### Error: "Transaction simulation failed"

**Solution**: Check account permissions, balances, and instruction data

### Error: "Blockhash not found"

**Solution**: Transaction expired, retry with fresh blockhash

---

## Security Best Practices

### Smart Contract

- ✅ Use PDAs for escrow (no private keys)
- ✅ Validate all inputs
- ✅ Check account ownership
- ✅ Use proper error codes
- ✅ Emit events for indexing

### Frontend

- ✅ Never store private keys
- ✅ Validate user inputs
- ✅ Show transaction previews
- ✅ Confirm before signing
- ✅ Handle wallet rejections

### Operations

- ✅ Use multi-sig for admin functions
- ✅ Monitor transactions
- ✅ Set up alerts
- ✅ Regular security audits
- ✅ Bug bounty program

---

## Testing Checklist

### Smart Contract Tests

- [ ] Create campaign successfully
- [ ] Reject invalid campaign parameters
- [ ] Accept contributions
- [ ] Reject contributions to inactive campaigns
- [ ] Calculate fees correctly
- [ ] Release funds to beneficiary
- [ ] Transfer platform fee to treasury
- [ ] Handle refunds properly

### Frontend Tests

- [ ] Wallet connects successfully
- [ ] Campaign creation works
- [ ] Donation flow completes
- [ ] Transaction confirmations show
- [ ] Error messages display
- [ ] Loading states work
- [ ] Mobile responsive

### Integration Tests

- [ ] End-to-end donation flow
- [ ] Real-time updates work
- [ ] Multiple wallets supported
- [ ] SOL and USDC both work
- [ ] Transaction history accurate

---

## Environment Variables

### Required

```env
# Solana RPC endpoint
VITE_SOLANA_RPC_URL=https://api.devnet.solana.com

# Program ID (after deployment)
VITE_PROGRAM_ID=YourProgramIdHere

# Platform treasury wallet
VITE_PLATFORM_TREASURY=YourTreasuryWalletHere
```

### Optional

```env
# Arrest data APIs
RAPIDAPI_KEY=your_key_here
ARREST_API_KEY=your_key_here

# Analytics
VITE_MIXPANEL_TOKEN=your_token_here
```

---

## Useful Resources

### Documentation

- Solana Docs: <https://docs.solana.com>
- Anchor Book: <https://book.anchor-lang.com>
- Wallet Adapter: <https://github.com/solana-labs/wallet-adapter>

### Tools

- Solana Explorer: <https://explorer.solana.com>
- Solscan: <https://solscan.io>
- Solana Beach: <https://solanabeach.io>

### Community

- Solana Discord: <https://discord.gg/solana>
- Anchor Discord: <https://discord.gg/anchorlang>
- Stack Exchange: <https://solana.stackexchange.com>

### RPC Providers

- Helius: <https://helius.dev> (recommended)
- QuickNode: <https://quicknode.com>
- Alchemy: <https://alchemy.com>

---

## Performance Optimization

### Reduce RPC Calls

```typescript
// Bad: Multiple calls
const campaign1 = await program.account.campaign.fetch(pda1);
const campaign2 = await program.account.campaign.fetch(pda2);

// Good: Batch call
const campaigns = await program.account.campaign.fetchMultiple([pda1, pda2]);
```

### Cache Data

```typescript
// Use React Query for caching
const { data: campaign } = useQuery({
  queryKey: ['campaign', campaignPda],
  queryFn: () => program.account.campaign.fetch(campaignPda),
  staleTime: 30000, // 30 seconds
});
```

### Optimize Transaction Size

- Minimize instruction data
- Use PDAs instead of passing large data
- Batch related operations

---

## Monitoring & Analytics

### Key Metrics to Track

- Total campaigns created
- Total SOL/USDC raised
- Number of unique donors
- Average donation size
- Transaction success rate
- Failed transaction reasons
- Wallet connection rate
- Page load times

### Tools

- **On-chain**: Helius webhooks, Solana account subscriptions
- **Frontend**: Google Analytics, Mixpanel
- **Errors**: Sentry
- **Uptime**: UptimeRobot

---

## Deployment Checklist

### Pre-Deployment

- [ ] All tests passing
- [ ] Security review completed
- [ ] Environment variables set
- [ ] RPC endpoint configured
- [ ] Treasury wallet ready

### Deployment

- [ ] Build program: `anchor build`
- [ ] Deploy to devnet first
- [ ] Test all functions on devnet
- [ ] Deploy to mainnet: `anchor deploy`
- [ ] Update frontend with program ID
- [ ] Verify on Solana Explorer

### Post-Deployment

- [ ] Create first campaign
- [ ] Test donation flow
- [ ] Monitor for errors
- [ ] Announce launch
- [ ] Engage community

---

## Emergency Procedures

### Smart Contract Bug

1. Pause new campaign creation (if possible)
2. Notify users immediately
3. Assess impact
4. Prepare fix
5. Redeploy if necessary
6. Compensate affected users

### RPC Downtime

1. Switch to backup RPC provider
2. Update environment variables
3. Restart services
4. Monitor stability

### Wallet Issues

1. Check wallet adapter versions
2. Test with multiple wallets
3. Provide alternative connection methods
4. Document workarounds

---

## Quick Wins for Growth

### Week 1

- Share on crypto Twitter
- Post in Solana Discord
- Submit to Product Hunt
- Create demo video

### Week 2

- Partner with 1 bail bond service
- Feature first success story
- Reach out to crypto influencers
- Write blog post

### Week 3

- Launch referral program
- Add leaderboard
- Create NFT receipts
- Expand to new city

### Week 4

- DAO governance proposal
- Token launch planning
- Mobile app development
- Security audit

---

## Remember

**"Move fast and ship things, but don't break people's money."**

- Start small, scale fast
- Test everything twice
- Listen to users
- Iterate quickly
- Stay mission-focused

**You're building something that matters. Let's go! 🚀**

---

*Quick Reference v1.0*
*Last Updated: December 5, 2025*
