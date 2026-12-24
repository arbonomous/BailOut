# 🚀 BailOut Smart Contract - Setup Guide

## Current Status

✅ **Smart Contract Created** - Full implementation with:
- `initialize` - Platform setup
- `create_campaign` - Create bail campaigns
- `contribute` - Donate SOL to campaigns
- `release_funds` - Release funds to beneficiaries
- `refund_campaign` - Refund if needed
- Platform fee calculation (5% default)

⚠️ **Build Issue** - There's a Cargo.lock version compatibility issue that needs to be resolved.

## Next Steps

### 1. Fix Build Issue

The smart contract has a Cargo.lock version 4 compatibility issue. To fix:

```bash
cd programs-bailout

# Option 1: Update Anchor to latest version
anchor upgrade

# Option 2: Use cargo directly with compatible version
cargo build-sbf

# Option 3: Delete and regenerate lock file
rm Cargo.lock
anchor build
```

### 2. Deploy to Devnet

Once built successfully:

```bash
# Make sure you have devnet SOL
solana airdrop 2

# Deploy
anchor deploy

# Update program ID in:
# - programs-bailout/Anchor.toml
# - src/client/lib/solana-program.ts
```

### 3. Generate TypeScript Types

After deployment:

```bash
cd programs-bailout
anchor idl parse -f programs/programs-bailout/src/lib.rs -o idl.json
anchor idl init -f idl.json <PROGRAM_ID>
```

Then copy the generated IDL to `src/client/lib/bailout-idl.ts`

### 4. Update Frontend Integration

The frontend client code is ready in:
- `src/client/lib/solana-program.ts` - Program client
- `src/client/lib/bailout-idl.ts` - IDL placeholder

Update `DonationModalCrypto.tsx` to use the smart contract instead of direct transfers.

## Smart Contract Features

### Campaign Lifecycle

1. **Create Campaign** - When a new arrest record is found
   - Creates on-chain campaign account
   - Sets target amount and beneficiary
   - Initializes with Active status

2. **Contribute** - Users donate SOL
   - Funds go to campaign escrow account
   - Updates raised amount
   - Auto-transitions to "Funded" when target reached

3. **Release Funds** - Platform authority releases to beneficiary
   - Calculates platform fee (5%)
   - Transfers net amount to bail bond service
   - Transfers fee to platform treasury
   - Marks campaign as "Released"

4. **Refund** - If fraud or cancellation
   - Can be called by creator or platform authority
   - Marks campaign as "Refunded"

### Security Features

- ✅ PDA (Program Derived Address) for all accounts
- ✅ Authority checks for sensitive operations
- ✅ Status validation (can't contribute to non-active campaigns)
- ✅ Overflow protection
- ✅ Platform fee automatically calculated

### Platform Fee

- Default: 5% (500 basis points)
- Configurable during initialization
- Automatically deducted on fund release
- Goes to platform treasury PDA

## Testing

Once deployed, test with:

```bash
cd programs-bailout
anchor test
```

Or use the TypeScript client in the frontend.

## Integration Checklist

- [ ] Fix Cargo.lock build issue
- [ ] Build smart contract successfully
- [ ] Deploy to devnet
- [ ] Update program ID in frontend
- [ ] Generate and update IDL
- [ ] Update DonationModalCrypto to use program
- [ ] Test create campaign flow
- [ ] Test contribute flow
- [ ] Test release funds flow
- [ ] End-to-end testing

## Current Implementation

The smart contract is fully implemented in:
`programs-bailout/programs/programs-bailout/src/lib.rs`

All core functionality is ready - just needs to be built and deployed!

