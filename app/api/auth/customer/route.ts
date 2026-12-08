import { NextRequest, NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/store';
import { Customer } from '@/lib/types';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();
  const { action } = body;

  if (action === 'demo') {
    const demoUser = db.customers[0];
    if (!demoUser) {
      return NextResponse.json({ error: 'No demo user found' }, { status: 404 });
    }
    const { password: _pw, ...safeUser } = demoUser;
    return NextResponse.json({ customer: safeUser });
  }

  if (action === 'login') {
    const identifier = String(body.identifier || '').trim().toLowerCase();
    const password = String(body.password || '');
    const customer = db.customers.find(
      (c) =>
        (c.email.toLowerCase() === identifier || c.phone === identifier) &&
        c.password === password
    );
    if (!customer) {
      return NextResponse.json(
        { error: 'Invalid phone/email or password.' },
        { status: 401 }
      );
    }
    const { password: _pw, ...safeUser } = customer;
    return NextResponse.json({ customer: safeUser });
  }

  if (action === 'register') {
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '1234');
    const skinNotes = String(body.skinNotes || '').trim();

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Name and phone number are required.' },
        { status: 400 }
      );
    }

    const exists = db.customers.some(
      (c) => c.phone === phone || (email && c.email.toLowerCase() === email)
    );
    if (exists) {
      return NextResponse.json(
        { error: 'An account with this phone or email already exists.' },
        { status: 409 }
      );
    }

    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name,
      phone,
      email: email || `${phone}@customer.local`,
      password,
      skinNotes,
      preferredBeautician: 'Any Available',
      createdAt: new Date().toISOString().split('T')[0],
    };

    db.customers.push(newCustomer);
    await writeDatabase(db);
    const { password: _pw, ...safeUser } = newCustomer;
    return NextResponse.json({ customer: safeUser }, { status: 201 });
  }

  if (action === 'updateProfile') {
    const { customerId, skinNotes, preferredBeautician } = body;
    const idx = db.customers.findIndex((c) => c.id === customerId);
    if (idx === -1) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }
    db.customers[idx] = {
      ...db.customers[idx],
      skinNotes: skinNotes ?? db.customers[idx].skinNotes,
      preferredBeautician: preferredBeautician ?? db.customers[idx].preferredBeautician,
    };
    await writeDatabase(db);
    const { password: _pw, ...safeUser } = db.customers[idx];
    return NextResponse.json({ customer: safeUser });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
