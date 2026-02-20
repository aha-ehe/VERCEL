import { Keypair, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { connection } from '@/lib/solana';
import { db } from '@/lib/db';

interface WalletInfo {
  address: string;
  balanceSol: number;
  balanceToken: number;
  username?: string;
  createdAt?: string;
}

export class WalletService {
  /**
   * Generates a new random wallet and registers it in our simulated DB.
   */
  async createWallet(username?: string): Promise<{ publicKey: string; secretKey: string }> {
    const keypair = Keypair.generate();
    const address = keypair.publicKey.toBase58();

    // Convert secret key to array for safe storage/display (user must save this!)
    const secretKey = JSON.stringify(Array.from(keypair.secretKey));

    // Register user in our DB
    db.createUser(address, username);

    // Request airdrop for initial SOL (Devnet simulation)
    // We do this in background or as a separate step usually, but for simulation let's trigger it.
    try {
      const signature = await connection.requestAirdrop(keypair.publicKey, 1 * LAMPORTS_PER_SOL);
      await connection.confirmTransaction(signature);
      console.log(`Airdropped 1 SOL to ${address}`);
    } catch (e) {
      console.warn('Airdrop failed (might happen on devnet):', e);
    }

    return { publicKey: address, secretKey };
  }

  /**
   * Gets wallet balance and info.
   */
  async getWalletInfo(address: string): Promise<WalletInfo> {
    const pubKey = new PublicKey(address);
    const balance = await connection.getBalance(pubKey);
    const user = db.getUser(address);

    // TODO: Fetch SPL Token balance (will be implemented in TokenService)
    const tokenBalance = 0;

    return {
      address,
      balanceSol: balance / LAMPORTS_PER_SOL,
      balanceToken: tokenBalance,
      username: user?.username,
      createdAt: user?.createdAt,
    };
  }

  /**
   * Simulates recovering a wallet from secret key.
   */
  recoverWallet(secretKeyArray: number[]): { publicKey: string } {
    const keypair = Keypair.fromSecretKey(Uint8Array.from(secretKeyArray));
    return { publicKey: keypair.publicKey.toBase58() };
  }
}

export const walletService = new WalletService();
