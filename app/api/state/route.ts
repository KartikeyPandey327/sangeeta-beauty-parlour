import { NextResponse, connection } from 'next/server';
import { readDatabase } from '@/lib/store';

export async function GET() {
  await connection();
  const db = await readDatabase();
  const { ownerPin: _pin, ...publicSettings } = db.settings;

  const safeCustomers = db.customers.map(({ password: _pw, ...rest }) => rest);

  return NextResponse.json(
    {
      settings: publicSettings,
      services: db.services,
      customers: safeCustomers,
      appointments: db.appointments,
      reviews: db.reviews,
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
