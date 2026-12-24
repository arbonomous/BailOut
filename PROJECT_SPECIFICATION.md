# BailOut - Decentralized Bail Assistance Platform
## Project Specification for AI Development

### 🎯 Mission & Vision

**BailOut** is a Solana-powered crowdfunding platform that enables anyone, anywhere to help people post bail using cryptocurrency. The platform democratizes access to bail assistance by connecting people in need with a global community of supporters through transparent, instant, blockchain-powered donations.

**The Problem:**
- 8 million people arrested annually in the US
- 70% are in jail because they can't afford bail
- Average bail: $10,000 (unaffordable for most)
- Traditional solutions are slow, expensive, and have limited access

**The Solution:**
A decentralized platform that allows instant crypto donations to help people post bail, with full transparency on the blockchain.

---

## 🏗️ Current Architecture

### Tech Stack

**Frontend:**
- **React 19** - UI framework
- **Vite 7** - Build tool and dev server
- **Tailwind CSS v4** - Styling
- **TypeScript** - Type safety
- **TanStack Query** - Data fetching and state management
- **Solana Wallet Adapter** - Wallet integration (Phantom, Solflare, etc.)
- **@solana/web3.js** - Solana blockchain SDK

**Backend:**
- **Hono** - Fast web framework
- **oRPC** - Type-safe RPC layer
- **Unstorage** - Key-value storage (in-memory/file-based)
- **Node.js** - Runtime

**Blockchain:**
- **Solana** - Layer 1 blockchain
- **Anchor Framework** - Solana program framework (Rust)
- **SOL** - Native token (USDC support planned)

**Data Sources:**
- **JailBase API** (via RapidAPI) - Arrest records
- **ArrestAPI** - California arrest data
- **DataDoesIt** - Comprehensive arrest data
- **Web Scrapers** - County jail websites (fallback)

---

## 📁 Project Structure

```
bailout/
├── src/
│   ├── client/              # Frontend React application
│   │   ├── components/      # React components
│   │   │   ├── CaseCard.tsx           # Individual bail case display
│   │   │   ├── Header.tsx             # App header
│   │   │   ├── StatsBar.tsx           # Platform statistics
│   │   │   ├── FilterBar.tsx          # Case filtering
│   │   │   ├── ShareModal.tsx         # Social sharing
│   │   │   ├── DonationModalCrypto.tsx # Crypto donation flow
│   │   │   └── WalletProvider.tsx     # Solana wallet context
│   │   ├── hooks/           # Custom React hooks
│   │   │   ├── useBailCases.ts        # Bail case data management
│   │   │   └── useBailoutProgram.ts   # Smart contract interaction
│   │   ├── lib/             # Core libraries
│   │   │   ├── solana-program.ts      # Solana program client
│   │   │   └── bailout-idl.ts        # Program IDL (Interface Definition)
│   │   ├── utils/           # Utility functions
│   │   │   ├── logger.ts              # Centralized logging
│   │   │   ├── arrest-processor.ts    # Arrest record processing
│   │   │   ├── helpers.ts             # General helpers
│   │   │   ├── share.ts               # Social sharing utilities
│   │   │   └── demo-data.ts           # Mock data generation
│   │   ├── types/           # TypeScript type definitions
│   │   ├── constants/       # App constants
│   │   ├── app.tsx          # Main app component
│   │   └── main.tsx         # Entry point
│   │
│   └── server/              # Backend Hono server
│       ├── rpc/             # API endpoints (oRPC)
│       │   ├── bailstream.ts          # Main bail case operations
│       │   ├── jailbase.ts            # JailBase API integration
│       │   ├── arrest-api.ts          # Unified arrest API
│       │   ├── mock-arrests.ts        # Mock data endpoint
│       │   └── scraper.ts             # Web scraping
│       ├── lib/             # Server utilities
│       │   ├── create-kv.ts           # Storage initialization
│       │   └── openai.ts              # AI integration
│       ├── routes/          # HTTP routes
│       │   ├── rpc.ts                 # RPC endpoint
│       │   └── client-entry.tsx       # SSR entry point
│       └── index.ts         # Server entry
│
├── programs-bailout/        # Solana smart contract (Anchor)
│   └── programs/
│       └── programs-bailout/
│           └── src/
│               └── lib.rs    # Rust smart contract
│
└── docs/                    # Documentation
    ├── guides/              # Technical guides
    ├── strategy/            # Business strategy
    ├── technical/           # Technical documentation
    └── status/              # Project status
```

---

## 🔑 Core Data Models

### BailCase
```typescript
interface BailCase {
  id: string;                    // Unique case ID
  arrestId: string;               // Original arrest record ID
  name: string;                   // Person's name
  age?: number;                   // Age
  charges: string;                // Criminal charges
  location: string;               // City, County, State
  arrestTime: string;            // When arrested
  bail: number;                   // Required bail amount (SOL)
  raised: number;                 // Amount raised so far (SOL)
  supporters: number;             // Number of donors
  story?: string;                 // Case description
  likes: number;                  // Social engagement
  trending: boolean;              // Trending flag
  category?: string;              // 'felony' | 'misdemeanor'
  image?: string;                 // Mugshot URL
  fullyFunded: boolean;          // Funding status
  createdAt: string;             // Creation timestamp
  updatedAt: string;              // Last update timestamp
}
```

### Comment
```typescript
interface Comment {
  id: string;
  caseId: string;
  author: string;
  text: string;
  time?: string;
  createdAt: string;
}
```

### ArrestRecord (from APIs)
```typescript
interface ArrestRecord {
  id: string;
  name: string;
  age?: number;
  charges: string;
  county: string;
  state: string;
  booking_date: string;
  mugshot?: string;
}
```

---

## 🎨 User Interface

### Main Features

1. **TikTok-Style Feed**
   - Vertical scrolling feed of bail cases
   - Each case displayed as a card with:
     - Person's photo/mugshot
     - Name, age, charges
     - Location and arrest date
     - Progress bar showing funding status
     - Like, comment, share, donate buttons

2. **Filtering System**
   - All cases
   - Trending (high engagement)
   - Needs Help (not fully funded)
   - Fully Funded

3. **Stats Bar**
   - Total raised across platform
   - People bailed out
   - Active supporters

4. **Donation Flow**
   - Connect Solana wallet (Phantom, Solflare, etc.)
   - Enter donation amount in SOL
   - Confirm transaction
   - View transaction on Solana Explorer

5. **Social Features**
   - Like cases
   - Comment on cases
   - Share to Twitter, Facebook, WhatsApp
   - Copy shareable link

---

## 🔄 Data Flow

### Current Implementation (Pre-Smart Contract)

1. **Arrest Data Loading:**
   ```
   App Loads → Fetch from Arrest APIs → Process Records → Create Bail Cases → Display in Feed
   ```

2. **Donation Flow:**
   ```
   User Clicks Donate → Connect Wallet → Enter Amount → 
   Create Solana Transaction → Send to Treasury Wallet → 
   Update Local State → Show Success
   ```

3. **Case Management:**
   - Cases stored in Unstorage (in-memory/file)
   - Real-time updates via TanStack Query
   - Comments, likes stored locally

### Planned Smart Contract Flow

1. **Campaign Creation:**
   ```
   Arrest Record → Create Campaign on Solana → 
   Store Campaign PDA → Return Campaign ID
   ```

2. **Donation Flow:**
   ```
   User Donates → Transfer SOL to Campaign Escrow → 
   Update Campaign State → Emit Event → 
   Frontend Syncs → Update UI
   ```

3. **Fund Release:**
   ```
   Campaign Fully Funded → Authority Releases Funds → 
   Deduct Platform Fee → Transfer to Beneficiary → 
   Update Campaign Status
   ```

---

## 🛠️ Key Components Explained

### 1. CaseCard Component
- Displays individual bail case
- Shows progress, stats, social engagement
- Handles user interactions (like, comment, donate, share)
- Responsive design with Tailwind CSS

### 2. DonationModalCrypto Component
- Wallet connection UI
- Amount input with quick-select buttons
- Transaction creation and sending
- Success/error handling
- Links to Solana Explorer

### 3. useBailCases Hook
- Manages bail case data fetching
- Handles mutations (create, like, comment)
- Integrates with oRPC backend
- Real-time updates via TanStack Query

### 4. Arrest Processor Utility
- Converts arrest records to bail cases
- Handles API response processing
- Fallback logic (real API → mock API → demo data)
- Type-safe transformations

### 5. Logger Utility
- Centralized logging system
- Configurable log levels (debug, info, warn, error)
- Environment-based configuration
- Replaces all console statements

---

## 🔌 API Integration

### Arrest Data Sources (Priority Order)

1. **RapidAPI JailBase** (Primary)
   - Endpoint: `jailbase-jailbase.p.rapidapi.com`
   - Requires: `RAPIDAPI_KEY`
   - Supports: Recent arrests, search by name/location

2. **ArrestAPI** (California only)
   - Endpoint: `api.arrestapi.com`
   - Requires: `ARREST_API_KEY`
   - Limited to California records

3. **DataDoesIt** (Most comprehensive)
   - Endpoint: `api.datadoesit.com`
   - Requires: `DATADOESIT_API_KEY`
   - Best coverage

4. **Web Scrapers** (Fallback)
   - Scrapes county jail websites
   - Uses Puppeteer for JS-rendered content
   - Cheerio for HTML parsing
   - Currently configured for: Orange County CA, Maricopa County AZ

5. **Mock Data** (Development)
   - Generated demo arrests
   - Used when APIs fail
   - Realistic test data

### API Response Handling

The system implements a cascading fallback:
```
Real API → Mock API → Demo Data
```

All responses are processed through `handleArrestApiResponse` utility which:
- Validates response structure
- Transforms records to BailCase format
- Handles errors gracefully
- Logs appropriately

---

## ⛓️ Smart Contract (Solana Program)

### Current Status
- **Code Complete**: Full Anchor program written in Rust
- **Not Deployed**: Waiting for build environment fix
- **Location**: `programs-bailout/programs/programs-bailout/src/lib.rs`

### Key Functions

1. **`initialize`**
   - Sets up platform with configurable fee (default 5%)
   - Creates platform account (PDA)
   - Sets authority

2. **`create_campaign`**
   - Creates on-chain bail campaign
   - Stores campaign data in PDA
   - Initializes funding state

3. **`contribute`**
   - Accepts SOL donations
   - Transfers to campaign escrow
   - Updates raised amount
   - Tracks supporters

4. **`release_funds`**
   - Releases funds when goal reached
   - Deducts platform fee automatically
   - Transfers to beneficiary
   - Updates campaign status

5. **`refund_campaign`**
   - Handles refunds for fraud/cancellation
   - Returns funds to contributors
   - Marks campaign as refunded

### Account Structures

**Platform Account:**
- Stores platform configuration
- Tracks total fees collected
- Platform statistics

**Campaign Account (PDA):**
- Campaign metadata
- Funding progress
- Status (Active, Funded, Released, Refunded)
- Creator and beneficiary addresses

---

## 🔐 Security Features

1. **PDA (Program Derived Address)**
   - All accounts use PDAs for security
   - Prevents unauthorized access

2. **Authority Checks**
   - Only authorized accounts can release funds
   - Platform fee collection verified

3. **Overflow Protection**
   - Safe math operations
   - Prevents integer overflow

4. **Status Validation**
   - Can't contribute to inactive campaigns
   - Can't release funds before goal reached

---

## 📊 Current Implementation Status

### ✅ Completed

- [x] Beautiful TikTok-style feed UI
- [x] Real-time donations, likes, comments
- [x] Arrest data API integration (multiple providers)
- [x] Solana wallet connection
- [x] Crypto donation flow (direct to treasury)
- [x] Transaction confirmations
- [x] Professional code organization
- [x] Type-safe TypeScript throughout
- [x] Centralized logging system
- [x] Error handling and fallbacks
- [x] Social sharing features
- [x] Filtering and search
- [x] Statistics dashboard

### 🚧 In Progress

- [ ] Smart contract deployment
- [ ] Escrow functionality
- [ ] Backend blockchain sync
- [ ] Campaign creation from smart contract

### 🎯 Planned

- [ ] USDC support
- [ ] Mobile app (iOS/Android)
- [ ] DAO governance
- [ ] Multi-language support
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Bail bond partner integration

---

## 🔧 Development Setup

### Prerequisites
- Node.js 20.19+ or 22.12+
- pnpm (or npm)
- Solana CLI tools
- Anchor framework
- Phantom wallet (for testing)

### Environment Variables

See `.env.example` for all required variables:

```env
# Solana
VITE_SOLANA_NETWORK=devnet
VITE_TREASURY_WALLET=<wallet-address>

# Arrest APIs (optional)
RAPIDAPI_KEY=<key>
ARREST_API_KEY=<key>
DATADOESIT_API_KEY=<key>

# Logging
LOG_LEVEL=info
VITE_LOG_LEVEL=info
```

### Key Commands

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Type checking
pnpm check:types

# Linting
pnpm lint
pnpm lint:fix

# Build
pnpm build
```

---

## 🎯 Next Steps for Development

### Immediate Priorities

1. **Deploy Smart Contract**
   - Fix build environment
   - Deploy to Solana devnet
   - Update program ID in frontend
   - Generate and integrate IDL

2. **Integrate Smart Contract**
   - Replace direct wallet transfers with contract calls
   - Implement campaign creation from arrests
   - Add escrow functionality
   - Sync on-chain data with frontend

3. **Backend Sync**
   - Create service to sync blockchain events
   - Update local database from on-chain state
   - Handle transaction confirmations
   - Implement retry logic

### Feature Enhancements

1. **Enhanced Donation Flow**
   - Support multiple tokens (USDC, USDT)
   - Recurring donations
   - Donation tiers/rewards
   - Anonymous donations option

2. **Verification System**
   - Verify arrest records
   - Partner with bail bond companies
   - Identity verification
   - Fraud prevention

3. **User Features**
   - User accounts/profiles
   - Donation history
   - Saved cases
   - Notifications

4. **Analytics & Reporting**
   - Campaign performance metrics
   - Donor analytics
   - Success rate tracking
   - Impact reporting

---

## 🧩 Key Design Patterns

### 1. Component Composition
- Small, focused components
- Single responsibility principle
- Reusable UI elements

### 2. Custom Hooks
- Business logic separated from UI
- Data fetching abstracted
- State management centralized

### 3. Type Safety
- Full TypeScript coverage
- Shared types between client/server
- No `any` types (strict mode)

### 4. Error Handling
- Graceful fallbacks
- User-friendly error messages
- Comprehensive logging
- Retry mechanisms

### 5. Progressive Enhancement
- Works without wallet (view-only)
- Enhances with wallet connection
- Graceful degradation

---

## 📝 Code Quality Standards

### TypeScript
- Strict mode enabled
- No implicit `any`
- Proper type definitions
- Interface-driven development

### Logging
- Centralized logger utility
- Configurable log levels
- Structured logging
- No console statements in production code

### Error Handling
- Try-catch blocks where needed
- User-friendly error messages
- Error boundaries in React
- Graceful degradation

### Code Organization
- Barrel exports for clean imports
- Consistent file structure
- Clear separation of concerns
- Modular architecture

---

## 🚀 Deployment Considerations

### Frontend
- Static site (Vite build)
- Can deploy to Vercel, Netlify, Cloudflare Pages
- Environment variables for configuration
- CDN for assets

### Backend
- Node.js server (Hono)
- Can deploy to Railway, Render, Fly.io
- Requires persistent storage for Unstorage
- Environment variables for API keys

### Smart Contract
- Deploy to Solana devnet (testing)
- Deploy to Solana mainnet (production)
- Requires SOL for deployment
- Program upgrade authority management

### Database
- Currently using Unstorage (file-based)
- Should migrate to PostgreSQL/MongoDB for production
- Consider Supabase, PlanetScale, or MongoDB Atlas

---

## 🎨 UI/UX Principles

1. **Mobile-First Design**
   - Responsive layout
   - Touch-friendly interactions
   - Optimized for small screens

2. **Accessibility**
   - Semantic HTML
   - ARIA labels where needed
   - Keyboard navigation
   - Screen reader support

3. **Performance**
   - Lazy loading
   - Image optimization
   - Code splitting
   - Efficient re-renders

4. **User Experience**
   - Clear call-to-actions
   - Loading states
   - Success/error feedback
   - Intuitive navigation

---

## 🔗 Important Links & Resources

### Documentation
- README.md - Main project documentation
- docs/guides/ - Technical guides
- docs/strategy/ - Business strategy
- docs/technical/ - Technical deep-dives

### External APIs
- [JailBase API](https://rapidapi.com/jailbase/api/jailbase)
- [ArrestAPI](https://arrestapi.com)
- [DataDoesIt](https://datadoesit.com)

### Solana Resources
- [Solana Docs](https://docs.solana.com)
- [Anchor Framework](https://www.anchor-lang.com)
- [Solana Web3.js](https://solana-labs.github.io/solana-web3.js)

---

## 💡 Key Insights for AI Development

### What Works Well
1. **Type-safe RPC layer** (oRPC) - Excellent for type safety
2. **TanStack Query** - Great for data fetching and caching
3. **Component-based architecture** - Easy to extend
4. **Centralized logging** - Easy debugging
5. **Fallback system** - Resilient to API failures

### Areas for Improvement
1. **Database** - Need proper database for production
2. **Authentication** - No user accounts yet
3. **Real-time sync** - Need blockchain event listeners
4. **Testing** - Need unit and integration tests
5. **Documentation** - Could use more inline docs

### Technical Debt
1. Some API response types could be more specific
2. Error handling could be more comprehensive
3. Need better loading states
4. Should add analytics tracking
5. Need proper CI/CD pipeline

---

## 🎯 Success Metrics

### Technical Metrics
- Page load time < 2s
- Transaction confirmation < 30s
- API response time < 500ms
- 99.9% uptime

### Business Metrics
- Cases created per day
- Total funds raised
- Number of successful bail releases
- User engagement (likes, comments, shares)
- Donor retention rate

---

## 📞 Contact & Support

For questions about this project:
- Check documentation in `docs/` folder
- Review code comments
- See README.md for setup instructions

---

**This specification provides a comprehensive overview of the BailOut platform. Use this as a reference when building out features, fixing bugs, or extending functionality.**

