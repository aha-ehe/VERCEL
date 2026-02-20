import { Connection, Keypair, clusterApiUrl } from '@solana/web3.js';
import bs58 from 'bs58';

// Use Devnet for simulation
const CLUSTER = 'devnet';
const RPC_URL = clusterApiUrl(CLUSTER);

// Create a persistent connection
export const connection = new Connection(RPC_URL, 'confirmed');

/**
 * Utility to create a Keypair from a secret key string (bs58 or array)
 * Useful for recovering wallets.
 */
export function getKeypairFromSecretKey(secretKeyString: string): Keypair {
  try {
    // Try bs58 first (most common format for Phantom export)
    const secretKey = bs58.decode(secretKeyString);
    return Keypair.fromSecretKey(secretKey);
  } catch (e) {
    try {
      // Fallback to JSON array format
      const secretKey = Uint8Array.from(JSON.parse(secretKeyString));
      return Keypair.fromSecretKey(secretKey);
    } catch (e2) {
      throw new Error('Invalid secret key format');
    }
  }
}

/**
 * Utility to request an airdrop on Devnet
 */
export async function requestAirdrop(publicKeyString: string, amount: number = 1): Promise<string> {
    try {
        const signature = await connection.requestAirdrop(
            new (require('@solana/web3.js').PublicKey)(publicKeyString),
            amount * 1000000000 // Convert SOL to lamports
        );
        const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
        await connection.confirmTransaction({
            blockhash,
            lastValidBlockHeight,
            signature
        });
        return signature;
    } catch (error) {
        console.error("Airdrop failed:", error);
        throw error;
    }
}
