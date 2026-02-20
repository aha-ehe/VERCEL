import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  sendAndConfirmTransaction
} from '@solana/web3.js';
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  getAccount,
  transfer
} from '@solana/spl-token';
import { connection, requestAirdrop } from '@/lib/solana';
import { db } from '@/lib/db';
import bs58 from 'bs58';

class TokenService {
  private mintAuthority: Keypair | null = null;
  private tokenMint: PublicKey | null = null;

  constructor() {
    this.init();
  }

  private async init() {
    // Load existing authority from DB or create new
    const savedAuthority = db.getMintAuthority();
    if (savedAuthority) {
      try {
        const secretKey = Uint8Array.from(JSON.parse(savedAuthority));
        this.mintAuthority = Keypair.fromSecretKey(secretKey);
      } catch (e) {
        console.error("Failed to load mint authority, generating new one.");
        this.mintAuthority = Keypair.generate();
        db.setMintAuthority(JSON.stringify(Array.from(this.mintAuthority.secretKey)));
      }
    } else {
      this.mintAuthority = Keypair.generate();
      db.setMintAuthority(JSON.stringify(Array.from(this.mintAuthority.secretKey)));
    }

    // Ensure authority has SOL for fees
    try {
      const balance = await connection.getBalance(this.mintAuthority.publicKey);
      if (balance < 1000000000) { // < 1 SOL
        console.log("Requesting airdrop for Mint Authority...");
        await requestAirdrop(this.mintAuthority.publicKey.toBase58(), 2);
      }
    } catch (e) {
      console.warn("Mint Authority Airdrop failed (continuing, but tx might fail):", e);
    }

    // Check if token mint exists
    const savedMint = db.getTokenMintAddress();
    if (savedMint) {
      this.tokenMint = new PublicKey(savedMint);
    } else {
      // Create new Token Mint (SimToken)
      if (this.mintAuthority) {
        this.tokenMint = await createMint(
          connection,
          this.mintAuthority,
          this.mintAuthority.publicKey,
          null,
          9 // 9 decimals
        );
        db.setTokenMintAddress(this.tokenMint.toBase58());
        console.log(`Created new SimToken Mint: ${this.tokenMint.toBase58()}`);
      }
    }
  }

  /**
   * Mints SimToken to a specific wallet address (Faucet).
   */
  async mintTokens(toAddress: string, amount: number = 100): Promise<string> {
    if (!this.mintAuthority || !this.tokenMint) {
      await this.init(); // Retry init if not ready
      if (!this.mintAuthority || !this.tokenMint) throw new Error("Token Service not initialized");
    }

    const toPublicKey = new PublicKey(toAddress);

    // Get or create the associated token account for the recipient
    const recipientTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      this.mintAuthority, // Payer
      this.tokenMint,
      toPublicKey
    );

    // Mint tokens
    const signature = await mintTo(
      connection,
      this.mintAuthority, // Payer
      this.tokenMint,
      recipientTokenAccount.address,
      this.mintAuthority, // Mint Authority
      amount * 1000000000 // Adjust for decimals (9)
    );

    console.log(`Minted ${amount} SimTokens to ${toAddress}`);
    return signature;
  }

  /**
   * Transfers SimToken from one wallet to another.
   * NOTE: This requires the sender's private key (backend signs on behalf of user? Or user signs?).
   * For this backend simulation, we assume custodial or user sends signed transaction.
   * If we want backend-facilitated transfer (custodial), we need sender's key.
   * Let's assume we are just minting for now, and simulating transfers might be frontend-driven.
   * But let's implement a 'faucet transfer' where the backend sends from its reserve if needed.
   *
   * Alternatively, if we store user keys (not recommended but for sim ok), we can do it.
   * Let's stick to Minting for backend. Transfer logic should be on frontend with Phantom usually.
   * But I will add a method to check balance.
   */
  async getTokenBalance(address: string): Promise<number> {
    if (!this.tokenMint) return 0;

    try {
      const pubKey = new PublicKey(address);
      const account = await getOrCreateAssociatedTokenAccount(
        connection,
        this.mintAuthority!, // We need a payer to fetch/create
        this.tokenMint,
        pubKey
      );
      return Number(account.amount) / 1000000000;
    } catch (e) {
      return 0;
    }
  }
}

export const tokenService = new TokenService();
