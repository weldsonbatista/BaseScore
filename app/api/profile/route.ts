import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET() {
  const profile = db.getProfile();
  return NextResponse.json(profile);
}

export async function POST(request: Request) {
  const data = await request.json();
  const updated = db.updateProfile(data);
  return NextResponse.json(updated);
}
