import { NextRequest, NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/store';

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();

  db.settings = {
    ...db.settings,
    ...(body.isOpen !== undefined ? { isOpen: Boolean(body.isOpen) } : {}),
    ...(body.openingHours !== undefined ? { openingHours: String(body.openingHours) } : {}),
    ...(body.tagline !== undefined ? { tagline: String(body.tagline) } : {}),
  };

  await writeDatabase(db);
  const { ownerPin: _pin, ...publicSettings } = db.settings;
  return NextResponse.json({ settings: publicSettings });
}
