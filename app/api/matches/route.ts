import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET() {
  const stats = db.getStats();
  return NextResponse.json(stats);
}

export async function POST(request: Request) {
  const data = await request.json();
  const saved = db.saveStat(data);
  return NextResponse.json(saved);
}
