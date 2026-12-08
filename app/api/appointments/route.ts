import { NextRequest, NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/store';
import { Appointment } from '@/lib/types';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();

  const {
    customerId,
    customerName,
    customerPhone,
    serviceIds,
    requestedDate,
    notes,
    isWalkIn,
    assignedTime,
    status,
  } = body;

  if (!customerName || !Array.isArray(serviceIds) || serviceIds.length === 0) {
    return NextResponse.json(
      { error: 'Customer name and at least one service are required.' },
      { status: 400 }
    );
  }

  const selectedServices = db.services.filter((s) => serviceIds.includes(s.id));
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

  let resolvedCustomerId = customerId;
  if (!resolvedCustomerId && customerPhone) {
    const existing = db.customers.find((c) => c.phone === customerPhone);
    if (existing) {
      resolvedCustomerId = existing.id;
    } else {
      const created = {
        id: `cust-${Date.now()}`,
        name: customerName,
        phone: customerPhone,
        email: `${customerPhone}@walkin.local`,
        password: 'demo',
        createdAt: new Date().toISOString().split('T')[0],
      };
      db.customers.push(created);
      resolvedCustomerId = created.id;
    }
  }

  const newAppointment: Appointment = {
    id: `apt-${Date.now()}`,
    customerId: resolvedCustomerId || `walkin-${Date.now()}`,
    customerName,
    customerPhone: customerPhone || 'Walk-in',
    serviceIds: selectedServices.map((s) => s.id),
    serviceNames: selectedServices.map((s) => s.name),
    totalPrice,
    requestedDate: requestedDate || new Date().toISOString().split('T')[0],
    assignedTime: assignedTime || null,
    status: status || (isWalkIn ? 'Completed' : 'Pending'),
    notes: notes || '',
    isWalkIn: Boolean(isWalkIn),
    createdAt: new Date().toISOString().split('T')[0],
  };

  db.appointments.unshift(newAppointment);
  await writeDatabase(db);

  return NextResponse.json({ appointment: newAppointment }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const db = await readDatabase();
  const { id, assignedTime, status, requestedDate, notes } = body;

  const idx = db.appointments.findIndex((a) => a.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
  }

  db.appointments[idx] = {
    ...db.appointments[idx],
    ...(assignedTime !== undefined ? { assignedTime } : {}),
    ...(status !== undefined ? { status } : {}),
    ...(requestedDate !== undefined ? { requestedDate } : {}),
    ...(notes !== undefined ? { notes } : {}),
  };

  await writeDatabase(db);
  return NextResponse.json({ appointment: db.appointments[idx] });
}
