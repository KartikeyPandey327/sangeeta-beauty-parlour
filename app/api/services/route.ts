import { NextRequest, NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/store';
import { ServiceItem } from '@/lib/types';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();

  const { name, category, price, durationMins, description } = body;
  if (!name || !price) {
    return NextResponse.json(
      { error: 'Service name and price are required.' },
      { status: 400 }
    );
  }

  const newService: ServiceItem = {
    id: `srv-${Date.now()}`,
    name: String(name),
    category: category || 'Facial & Skin',
    price: Number(price),
    durationMins: Number(durationMins || 45),
    available: true,
    description: String(description || 'Signature parlour treatment.'),
  };

  db.services.push(newService);
  await writeDatabase(db);
  return NextResponse.json({ service: newService }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();
  const { id, available, price, name, durationMins } = body;

  const idx = db.services.findIndex((s) => s.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Service not found' }, { status: 404 });
  }

  db.services[idx] = {
    ...db.services[idx],
    ...(available !== undefined ? { available: Boolean(available) } : {}),
    ...(price !== undefined ? { price: Number(price) } : {}),
    ...(name !== undefined ? { name: String(name) } : {}),
    ...(durationMins !== undefined ? { durationMins: Number(durationMins) } : {}),
  };

  await writeDatabase(db);
  return NextResponse.json({ service: db.services[idx] });
}
