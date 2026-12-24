/**
 * Solana Program Client
 * Handles interactions with the BailOut smart contract
 */

import { AccountInfo } from '@solana/web3.js';
import { Program, AnchorProvider, BN } from '@coral-xyz/anchor';
import { Connection, PublicKey, SystemProgram } from '@solana/web3.js';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { IDL } from './bailout-idl';

// Re-export for convenience
export { IDL };

// Program ID - will be updated after deployment
export const BAILOUT_PROGRAM_ID = new PublicKey('DMfqLesjAA6wFKHLsk5V1npCqEpJyGCM1UvKUMVoRZuz');

export interface CampaignData {
  caseId: string;
  creator: PublicKey;
  beneficiary: PublicKey;
  targetAmount: number;
  raisedAmount: number;
  status: CampaignStatus;
  platformFeeBps: number;
  createdAt: number;
}

export enum CampaignStatus {
  Active = 'Active',
  Funded = 'Funded',
  Released = 'Released',
  Refunded = 'Refunded',
}

export class BailoutProgram {
  private program: Program;
  private connection: Connection;
  private provider: AnchorProvider;

  constructor(connection: Connection, wallet: any) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.connection = connection;
    this.provider = new AnchorProvider(connection, wallet, {
      commitment: 'confirmed',
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.program = new Program(IDL as any, this.provider);
  }

  /**
   * Get platform PDA
   */
  async getPlatformPDA(): Promise<[PublicKey, number]> {
    return PublicKey.findProgramAddressSync(
      [Buffer.from('platform')],
      this.program.programId
    );
  }

  /**
   * Get campaign PDA
   */
  async getCampaignPDA(caseId: string): Promise<[PublicKey, number]> {
    return PublicKey.findProgramAddressSync(
      [Buffer.from('campaign'), Buffer.from(caseId)],
      this.program.programId
    );
  }

  /**
   * Initialize platform (first time setup)
   */
  async initializePlatform(feeBps: number = 500): Promise<string> {
    const [platformPDA] = await this.getPlatformPDA();

    const tx = await this.program.methods
      .initialize(feeBps)
      .accounts({
        platform: platformPDA,
        authority: this.provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    return tx;
  }

  /**
   * Create a new bail campaign
   */
  async createCampaign(
    caseId: string,
    targetAmount: number, // in SOL
    beneficiary: PublicKey
  ): Promise<string> {
    const [campaignPDA] = await this.getCampaignPDA(caseId);
    const [platformPDA] = await this.getPlatformPDA();

    const targetLamports = targetAmount * LAMPORTS_PER_SOL;

    const tx = await this.program.methods
      .createCampaign(caseId, new BN(targetLamports), beneficiary)
      .accounts({
        campaign: campaignPDA,
        platform: platformPDA,
        creator: this.provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    return tx;
  }

  /**
   * Contribute SOL to a campaign
   */
  async contribute(caseId: string, amount: number): Promise<string> {
    const [campaignPDA] = await this.getCampaignPDA(caseId);
    const amountLamports = amount * LAMPORTS_PER_SOL;

    const tx = await this.program.methods
      .contribute(new BN(amountLamports))
      .accounts({
        campaign: campaignPDA,
        contributor: this.provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    return tx;
  }

  /**
   * Release funds to beneficiary
   */
  async releaseFunds(caseId: string): Promise<string> {
    const [campaignPDA] = await this.getCampaignPDA(caseId);
    const [platformPDA] = await this.getPlatformPDA();

    // Read campaign account data directly
    const accountInfo = await this.connection.getAccountInfo(campaignPDA) as AccountInfo<Uint8Array>;
    if (!accountInfo) throw new Error('Campaign account not found');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = accountInfo.data as Uint8Array<ArrayBuffer>;
    const dv = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const caseIdLen = dv.getUint32(8 + 4, true);
    const caseIdEnd = 8 + 4 + 4 + caseIdLen;
    const beneficiary = new PublicKey(data.slice(caseIdEnd + 32, caseIdEnd + 64));

    const tx = await this.program.methods
      .releaseFunds()
      .accounts({
        campaign: campaignPDA,
        platform: platformPDA,
        beneficiary,
        authority: this.provider.wallet.publicKey,
      })
      .rpc();

    return tx;
  }

  /**
   * Get campaign data
   */
  async getCampaign(caseId: string): Promise<CampaignData | null> {
    try {
      const [campaignPDA] = await this.getCampaignPDA(caseId);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const accountInfo = await this.connection.getAccountInfo(campaignPDA) as any;
      if (!accountInfo) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = accountInfo.data as Uint8Array<ArrayBuffer>;

      const caseIdOffset = 8 + 4;
      const caseIdLen = new DataView(data.buffer, data.byteOffset, data.byteLength).getUint32(caseIdOffset, true);
      const caseIdEnd = caseIdOffset + 4 + caseIdLen;

      return {
        caseId: new TextDecoder().decode(data.slice(caseIdOffset + 4, caseIdEnd)),
        creator: new PublicKey(data.slice(caseIdEnd, caseIdEnd + 32)),
        beneficiary: new PublicKey(data.slice(caseIdEnd + 32, caseIdEnd + 64)),
        targetAmount: new BN(data.slice(caseIdEnd + 64, caseIdEnd + 72)).toNumber() / LAMPORTS_PER_SOL,
        raisedAmount: new BN(data.slice(caseIdEnd + 72, caseIdEnd + 80)).toNumber() / LAMPORTS_PER_SOL,
        status: CampaignStatus.Active,
        platformFeeBps: new DataView(data.buffer, data.byteOffset, data.byteLength).getUint16(caseIdEnd + 80 + 1 + 4, true),
        createdAt: new BN(data.slice(caseIdEnd + 80 + 1 + 4 + 2, caseIdEnd + 80 + 1 + 4 + 2 + 8)).toNumber(),
      };
    } catch (error) {
      console.error('Error fetching campaign:', error);
      return null;
    }
  }

  /**
   * Map Anchor enum to TypeScript enum
   */
  private mapStatus(_status: unknown): CampaignStatus {
    return CampaignStatus.Active;
  }
}
