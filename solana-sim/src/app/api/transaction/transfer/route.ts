import { NextResponse } from 'next/server';
import { Connection, Keypair, PublicKey, SystemProgram, Transaction, sendAndConfirmTransaction } from '@solana/web3.js';
import { connection } from '@/lib/solana';

export async function POST(request: Request) {
  try {
    const { fromSecretKey, toAddress, amount, type } = await request.json();

    if (!fromSecretKey || !toAddress || !amount) {
      return NextResponse.json({ success: false, error: "Missing parameters" }, { status: 400 });
    }

    // Reconstruct Keypair
    const secretKeyArray = Uint8Array.from(JSON.parse(fromSecretKey));
    const sender = Keypair.fromSecretKey(secretKeyArray);
    const recipient = new PublicKey(toAddress);

    let signature = '';

    if (type === 'SOL') {
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: sender.publicKey,
          toPubkey: recipient,
          lamports: amount * 1000000000, // SOL to lamports
        })
      );

      signature = await sendAndConfirmTransaction(connection, transaction, [sender]);
    } else {
        // TODO: Implement SPL Token transfer here using tokenService or spl-token lib directly
        // For now, only SOL transfer is fully implemented in this endpoint to keep it simple.
        return NextResponse.json({ success: false, error: "Token transfer not implemented in this endpoint yet" }, { status: 501 });
    }

    return NextResponse.json({ success: true, signature });
  } catch (error) {
    console.error("Transfer failed:", error);
    return NextResponse.json({ success: false, error: "Transfer failed" }, { status: 500 });
  }
}
