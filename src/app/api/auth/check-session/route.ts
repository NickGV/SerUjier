import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/shared/lib/auth';

export async function GET() {
  try {
    return NextResponse.json({ user: await getCurrentUser() });
  } catch (error) {
    console.error('Error checking session:', error);
    return NextResponse.json({ user: null });
  }
}
