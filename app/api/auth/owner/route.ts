import { NextRequest, NextResponse } from 'next/server';
import { readDatabase } from '@/lib/store';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();
  const entered = String(body.pin || '').trim();
  const expected = process.env.OWNER_PASSWORD || 'Sangeeta@2026';

  if (entered === expected || entered === db.settings.ownerPin) {
    return NextResponse.json({ authenticated: true });
  }

  return NextResponse.json({ error: 'Incorrect Owner Password' }, { status: 401 });
}
