import { NextRequest, NextResponse } from 'next/server';
import { readDatabase } from '@/lib/store';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();

  if (body.demo === true || String(body.pin || '') === db.settings.ownerPin) {
    return NextResponse.json({ authenticated: true });
  }

  return NextResponse.json({ error: 'Incorrect Owner PIN' }, { status: 401 });
}
