import { NextResponse } from 'next/server';
import { walletService } from '@/services/walletService';

export async function GET(
  request: Request,
  { params }: { params: { address: string } }
) {
  try {
    const { address } = await params;
    if (!address) {
      return NextResponse.json({ success: false, error: "Address is required" }, { status: 400 });
    }

    const info = await walletService.getWalletInfo(address);
    return NextResponse.json({ success: true, info });
  } catch (error) {
    console.error("Failed to fetch wallet info:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch wallet info" }, { status: 500 });
  }
}
