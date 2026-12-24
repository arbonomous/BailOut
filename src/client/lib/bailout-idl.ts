/**
 * BailOut Program IDL
 * This will be auto-generated after deploying the smart contract
 * For now, this is a placeholder structure
 */

export const IDL = {
  version: '0.1.0',
  name: 'programs_bailout',
  instructions: [
    {
      name: 'initialize',
      accounts: [
        { name: 'platform', isMut: true, isSigner: false },
        { name: 'authority', isMut: true, isSigner: true },
        { name: 'systemProgram', isMut: false, isSigner: false },
      ],
      args: [{ name: 'platformFeeBps', type: 'u16' }],
    },
    {
      name: 'createCampaign',
      accounts: [
        { name: 'campaign', isMut: true, isSigner: false },
        { name: 'platform', isMut: true, isSigner: false },
        { name: 'creator', isMut: true, isSigner: true },
        { name: 'systemProgram', isMut: false, isSigner: false },
      ],
      args: [
        { name: 'caseId', type: 'string' },
        { name: 'targetAmount', type: 'u64' },
        { name: 'beneficiary', type: 'publicKey' },
      ],
    },
    {
      name: 'contribute',
      accounts: [
        { name: 'campaign', isMut: true, isSigner: false },
        { name: 'contributor', isMut: true, isSigner: true },
        { name: 'systemProgram', isMut: false, isSigner: false },
      ],
      args: [{ name: 'amount', type: 'u64' }],
    },
    {
      name: 'releaseFunds',
      accounts: [
        { name: 'campaign', isMut: true, isSigner: false },
        { name: 'platform', isMut: true, isSigner: false },
        { name: 'beneficiary', isMut: true, isSigner: false },
        { name: 'authority', isMut: false, isSigner: true },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: 'Campaign',
      type: {
        kind: 'struct',
        fields: [
          { name: 'caseId', type: 'string' },
          { name: 'creator', type: 'publicKey' },
          { name: 'beneficiary', type: 'publicKey' },
          { name: 'targetAmount', type: 'u64' },
          { name: 'raisedAmount', type: 'u64' },
          { name: 'status', type: { defined: 'CampaignStatus' } },
          { name: 'platformFeeBps', type: 'u16' },
          { name: 'createdAt', type: 'i64' },
          { name: 'bump', type: 'u8' },
        ],
      },
    },
    {
      name: 'Platform',
      type: {
        kind: 'struct',
        fields: [
          { name: 'authority', type: 'publicKey' },
          { name: 'feeBps', type: 'u16' },
          { name: 'totalRaised', type: 'u64' },
          { name: 'totalCampaigns', type: 'u64' },
        ],
      },
    },
  ],
  types: [
    {
      name: 'CampaignStatus',
      type: {
        kind: 'enum',
        variants: [
          { name: 'Active' },
          { name: 'Funded' },
          { name: 'Released' },
          { name: 'Refunded' },
        ],
      },
    },
  ],
};

