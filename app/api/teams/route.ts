import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function GET() {
  const teams = db.getTeams();
  return NextResponse.json(teams);
}

export async function POST(request: Request) {
  const data = await request.json();
  const saved = db.addTeam(data);
  return NextResponse.json(saved);
}
