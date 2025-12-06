import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET() {
  const weights = db.getWeights();
  return NextResponse.json(weights);
}

export async function POST(request: Request) {
  const data = await request.json();
  const saved = db.updateWeights(data);
  return NextResponse.json(saved);
}
