import { NextRequest, NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/store';
import { Review } from '@/lib/types';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();

  const { customerId, customerName, serviceName, rating, comment } = body;
  if (!customerName || !comment || !rating) {
    return NextResponse.json(
      { error: 'Name, rating, and review text are required.' },
      { status: 400 }
    );
  }

  const newReview: Review = {
    id: `rev-${Date.now()}`,
    customerId: customerId || 'guest',
    customerName: String(customerName),
    serviceName: String(serviceName || 'Parlour Experience'),
    rating: Math.min(5, Math.max(1, Number(rating))),
    comment: String(comment).trim(),
    createdAt: new Date().toISOString().split('T')[0],
  };

  db.reviews.unshift(newReview);
  await writeDatabase(db);
  return NextResponse.json({ review: newReview }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();
  const { id, ownerReply } = body;

  const idx = db.reviews.findIndex((r) => r.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Review not found' }, { status: 404 });
  }

  db.reviews[idx].ownerReply = String(ownerReply || '').trim();
  await writeDatabase(db);
  return NextResponse.json({ review: db.reviews[idx] });
}
