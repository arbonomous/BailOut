# 🚀 BailOut - Decentralized Bail Assistance Platform

**Democratizing freedom through blockchain technology**

A Solana-powered crowdfunding platform that enables anyone, anywhere to help people post bail using cryptocurrency.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solana](https://img.shields.io/badge/Solana-Devnet-purple)](https://solana.com)
[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev)

---

## 🎯 Mission

Help people get released from jail by connecting them with a global community of supporters through transparent, instant, blockchain-powered donations.

---

## ✨ Features

- 🌍 **Global Access** - Anyone with a Solana wallet can donate
- ⚡ **Instant Transfers** - Crypto donations arrive in seconds
- 💎 **Low Fees** - 0% platform fee (pure public good)
- 🔍 **Transparent** - All transactions on-chain and auditable
- 📱 **Social Feed** - TikTok-style interface with real arrest records
- 🤝 **Community-Driven** - Decentralized and autonomous

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20.19+ or 22.12+
- pnpm (or npm)
- Phantom wallet (for testing)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd bailout

# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env

# Start development server
pnpm dev
```

### Testing

1. Install [Phantom Wallet](https://phantom.app)
2. Switch to Devnet in Phantom settings
3. Get test SOL from [Solana Faucet](https://faucet.solana.com)
4. Open <http://localhost:5173>
5. Connect wallet and make a test donation!

---

## 📁 Project Structure

```
bailout/
├── docs/                      # Documentation
│   ├── strategy/             # Business & launch strategy
│   ├── guides/               # Technical guides
│   └── archive/              # Legacy docs
├── src/
│   ├── client/               # Frontend (React)
│   │   ├── components/       # React components
│   │   │   ├── CaseCard.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── StatsBar.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   ├── ShareModal.tsx
│   │   │   ├── DonationModalCrypto.tsx
│   │   │   └── WalletProvider.tsx
│   │   ├── hooks/            # Custom React hooks
│   │   │   └── useBailCases.ts
│   │   ├── utils/            # Utility functions
│   │   │   ├── helpers.ts
│   │   │   ├── share.ts
│   │   │   └── demo-data.ts
│   │   ├── types/            # TypeScript types
│   │   ├── constants/        # App constants
│   │   ├── styles/           # CSS files
│   │   ├── app.tsx           # Main app component
│   │   ├── main.tsx          # Entry point
│   │   └── rpc-client.ts     # RPC client
│   └── server/              # Backend (Hono)
│       ├── rpc/              # API endpoints
│       ├── lib/              # Utilities
│       ├── types/            # Server types
│       ├── config/           # Configuration
│       └── index.ts          # Server entry
├── .storage/                 # Persistent data (gitignored)
├── .env.example              # Environment variables template
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 💻 Tech Stack

### Frontend

- **React 19** - UI framework
- **Vite 7** - Build tool
- **Tailwind CSS v4** - Styling
- **Solana Wallet Adapter** - Wallet integration
- **@solana/web3.js** - Solana SDK
- **TanStack Query** - Data fetching

### Backend

- **Hono** - Web framework
- **oRPC** - Type-safe APIs
- **Unstorage** - Key-value storage

### Blockchain

- **Solana** - Layer 1 blockchain
- **Phantom/Solflare** - Supported wallets
- **SOL** - Native token (USDC coming soon)

---

## 🎯 Current Status

✅ **Completed**

- Beautiful TikTok-style feed UI
- Real-time donations, likes, comments
- Arrest data API integration
- Solana wallet connection
- Crypto donation flow
- Transaction confirmations
- Professional code organization

🚧 **In Progress**

- Smart contract deployment
- Escrow functionality
- Backend blockchain sync

🎯 **Planned**

- USDC support
- Mobile app
- DAO governance
- Multi-language support

---

## 📚 Documentation

### Getting Started

- **[QUICK_START.md](./docs/guides/QUICK_START.md)** - Quick start guide
- **[SUCCESS.md](./docs/guides/SUCCESS.md)** - Testing guide & next steps
- **[QUICK_START_INTEGRATION.md](./docs/guides/QUICK_START_INTEGRATION.md)** - 5-minute setup

### Strategy & Business

- **[EXECUTIVE_SUMMARY.md](./docs/strategy/EXECUTIVE_SUMMARY.md)** - High-level overview
- **[ZERO_COST_STRATEGY.md](./docs/strategy/ZERO_COST_STRATEGY.md)** - Free launch guide
- **[30_DAY_PLAN.md](./docs/strategy/30_DAY_PLAN.md)** - Day-by-day roadmap

### Technical

- **[SOLANA_IMPLEMENTATION.md](./docs/guides/SOLANA_IMPLEMENTATION.md)** - Smart contract guide
- **[INTEGRATION_GUIDE.md](./docs/guides/INTEGRATION_GUIDE.md)** - Detailed integration
- **[QUICK_REFERENCE.md](./docs/guides/QUICK_REFERENCE.md)** - Commands & snippets
- **[SMART_CONTRACT_SUMMARY.md](./docs/technical/SMART_CONTRACT_SUMMARY.md)** - Smart contract overview
- **[README_SMART_CONTRACT.md](./docs/technical/README_SMART_CONTRACT.md)** - Smart contract documentation
- **[BUILD_FIX_GUIDE.md](./docs/technical/BUILD_FIX_GUIDE.md)** - Build troubleshooting
- **[BUILD_ENVIRONMENT_FIX.md](./docs/technical/BUILD_ENVIRONMENT_FIX.md)** - Environment setup

### Status & Progress

- **[CURRENT_STATUS.md](./docs/status/CURRENT_STATUS.md)** - Current development status
- **[NEXT_STEPS.md](./docs/status/NEXT_STEPS.md)** - Next steps and roadmap

---

## 🔧 Development

### Available Scripts

```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm preview          # Preview production build

# Code Quality
pnpm check:types       # TypeScript type checking
pnpm lint             # ESLint
pnpm lint:fix          # Fix linting issues
```

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Solana Configuration
VITE_SOLANA_NETWORK=devnet          # or mainnet-beta
VITE_TREASURY_WALLET=<your-wallet>  # Your treasury wallet address

# Optional: Custom RPC
VITE_SOLANA_RPC_URL=https://api.devnet.solana.com

# Arrest Data APIs (optional)
RAPIDAPI_KEY=<your-key>
```

---

## 🏗️ Code Organization

This project follows professional coding standards:

- **Modular Components** - Reusable, single-responsibility components
- **Custom Hooks** - Business logic separated into hooks
- **Type Safety** - Shared types between client and server
- **Utility Functions** - Pure, testable helper functions
- **Constants** - Centralized configuration
- **Barrel Exports** - Clean import paths

### Key Patterns

- **Component Composition** - Small, focused components
- **Custom Hooks** - Data fetching and state management
- **TypeScript First** - Full type coverage
- **Path Aliases** - `@/` for clean imports

---

## 🤝 Contributing

We welcome contributions! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style
- Write meaningful commit messages
- Test thoroughly before submitting
- Update documentation as needed
- Use TypeScript for all new code
- Keep components small and focused

---

## 🗺️ Roadmap

### Phase 1: Foundation (Complete ✅)

- [x] Build beautiful UI
- [x] Integrate arrest data APIs
- [x] Add Solana wallet connection
- [x] Implement crypto donations
- [x] Professional code organization

### Phase 2: Smart Contracts (In Progress 🚧)

- [ ] Deploy Solana program
- [ ] Add escrow functionality
- [ ] Implement refund mechanism
- [ ] Security audit

### Phase 3: Launch (Planned 🎯)

- [ ] Deploy to mainnet
- [ ] Onboard bail bond partners
- [ ] Marketing campaign
- [ ] First 100 campaigns

### Phase 4: Scale (Future 🌟)

- [ ] Mobile app (iOS/Android)
- [ ] DAO governance
- [ ] USDC support
- [ ] International expansion

---

## 📊 Success Metrics

### Month 1 Goals

- 50+ bail cases created
- $25,000+ total raised
- 500+ unique donors
- 10+ successful bail releases

### Year 1 Vision

- 10,000 people bailed out
- $10M+ raised
- 50,000+ donors
- 50+ cities covered

---

## ⚖️ Legal & Compliance

- **Structure**: Decentralized protocol (no company)
- **Custody**: No custody of funds (smart contract escrow)
- **Transparency**: All transactions on-chain
- **Disclaimers**: Platform facilitates, doesn't guarantee
- **Fraud Prevention**: Verification system + refund mechanism

See [ZERO_COST_STRATEGY.md](./docs/strategy/ZERO_COST_STRATEGY.md) for full legal strategy.

---

## 🌟 Why This Matters

### The Problem

- **8 million** people arrested annually in the US
- **70%** are in jail because they can't afford bail
- **Average bail**: $10,000 (unaffordable for most)
- **Traditional solutions**: Slow, expensive, limited access

### Our Impact

Every person bailed out is:

- ✅ A family reunited
- ✅ A job saved
- ✅ A life changed
- ✅ A system challenged

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

Built with:

- [React](https://react.dev/)
- [Solana](https://solana.com/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Hono](https://hono.dev/)

Inspired by the bail reform movement and the power of decentralized technology to create positive social change.

---

## 💬 Contact & Community

- **Twitter**: [@BailOutSolana](https://twitter.com/BailOutSolana) [Coming Soon]
- **Discord**: [Link TBD]
- **Email**: [Your email]

---

## 🚀 Ready to Launch?

1. Read [EXECUTIVE_SUMMARY.md](./docs/strategy/EXECUTIVE_SUMMARY.md) for the big picture
2. Follow [30_DAY_PLAN.md](./docs/strategy/30_DAY_PLAN.md) day by day
3. Reference [QUICK_REFERENCE.md](./docs/guides/QUICK_REFERENCE.md) when stuck
4. Build something that changes lives! 💪

---

**"Decentralizing freedom, one transaction at a time."** 🌟

*Let's build this together.*

---

*Built with ❤️ for social justice*
