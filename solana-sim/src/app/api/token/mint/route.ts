import { NextResponse } from 'next/server';
import { tokenService } from '@/services/tokenService';

export async function POST(request: Request) {
  try {
    const { toAddress, amount } = await request.json();

    if (!toAddress) {
      return NextResponse.json({ success: false, error: "Recipient address is required" }, { status: 400 });
    }

    const signature = await tokenService.mintTokens(toAddress, amount);
    return NextResponse.json({ success: true, signature });
  } catch (error) {
    console.error("Mint failed:", error);
    return NextResponse.json({ success: false, error: "Mint failed" }, { status: 500 });
  }
}
