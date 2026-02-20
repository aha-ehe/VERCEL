import { NextResponse } from 'next/server';
import { walletService } from '@/services/walletService';

export async function POST(request: Request) {
  try {
    const { username } = await request.json();
    const wallet = await walletService.createWallet(username);
    return NextResponse.json({ success: true, wallet });
  } catch (error) {
    console.error("Failed to create wallet:", error);
    return NextResponse.json({ success: false, error: "Failed to create wallet" }, { status: 500 });
  }
}
