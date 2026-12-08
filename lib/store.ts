import fs from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ParlourDatabase } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function getSupabaseClients(): SupabaseClient[] {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return [];
  const keys = [
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    'sb_publishable_n0UC42fZIsICFrkzNdTIgA_0aL-jCZ_',
  ].filter((k, idx, arr): k is string => Boolean(k) && arr.indexOf(k) === idx);

  return keys.map((key) =>
    createClient(url, key, {
      auth: { persistSession: false },
    })
  );
}

function getTodayISO(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

function getPastDateISO(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

function createInitialData(): ParlourDatabase {
  const today = getTodayISO();
  return {
    settings: {
      name: 'Sangeeta Beauty Parlour',
      tagline: 'Timeless Beauty, Effortless Care',
      isOpen: true,
      openingHours: '10:00 AM – 8:30 PM (Tue–Sun)',
      phone: '+91 98765 43210',
      whatsapp: '919876543210',
      address: 'Shop 12, Rose Arcade, MG Road, Civil Lines',
      ownerPin: '1234',
    },
    services: [
      {
        id: 'srv-1',
        name: 'Gold Radiance Facial',
        category: 'Facial & Skin',
        price: 1299,
        durationMins: 60,
        available: true,
        description:
          'Deep cleansing, gold-infused exfoliation, and relaxing lymphatic glow massage.',
      },
      {
        id: 'srv-2',
        name: 'Royal Bridal Makeup',
        category: 'Bridal & Makeup',
        price: 12500,
        durationMins: 150,
        available: true,
        description:
          'HD & Airbrush bridal finish with hairstyling, saree/lehenga draping, and lashes.',
      },
      {
        id: 'srv-3',
        name: 'Keratin & Moroccan Hair Spa',
        category: 'Hair',
        price: 1499,
        durationMins: 60,
        available: true,
        description:
          'Nourishing argan oil steam therapy for silky, frizz-free, luminous hair.',
      },
      {
        id: 'srv-4',
        name: 'Luxury Gel Nail Art',
        category: 'Nails & Spa',
        price: 899,
        durationMins: 45,
        available: true,
        description: 'Cuticle care, gel polish extensions, and custom minimalist nail art.',
      },
      {
        id: 'srv-5',
        name: 'Signature Haircut & Blowdry',
        category: 'Hair',
        price: 599,
        durationMins: 40,
        available: true,
        description:
          'Precision layered or feather cut tailored to your face shape with bouncy blowdry.',
      },
      {
        id: 'srv-6',
        name: 'De-Tan & Cleanup',
        category: 'Facial & Skin',
        price: 699,
        durationMins: 35,
        available: true,
        description:
          'Instant tan removal pack with gentle steam extraction and soothing serum.',
      },
      {
        id: 'srv-7',
        name: 'Party Glam Makeup',
        category: 'Bridal & Makeup',
        price: 2999,
        durationMins: 75,
        available: true,
        description: 'Soft-glam evening look with waterproof base and custom eye styling.',
      },
      {
        id: 'srv-8',
        name: 'Aroma Pedicure & Manicure',
        category: 'Nails & Spa',
        price: 1099,
        durationMins: 55,
        available: false,
        description:
          'Warm rose-petal soak, scrub, heel repair, and relaxing reflexology massage.',
      },
    ],
    customers: [
      {
        id: 'cust-1',
        name: 'Priya Sharma',
        phone: '9876500001',
        email: 'priya@example.com',
        password: 'demo',
        skinNotes: 'Sensitive skin — prefers herbal/mild products',
        preferredBeautician: 'Sangeeta Ji',
        createdAt: getPastDateISO(45),
      },
      {
        id: 'cust-2',
        name: 'Ananya Verma',
        phone: '9876500002',
        email: 'ananya@example.com',
        password: 'demo',
        skinNotes: 'Dry hair ends, loves warm oil massage',
        preferredBeautician: 'Ritu',
        createdAt: getPastDateISO(30),
      },
      {
        id: 'cust-3',
        name: 'Meera Patel',
        phone: '9876500003',
        email: 'meera@example.com',
        password: 'demo',
        skinNotes: 'Bridal client — prefers soft peach tones',
        preferredBeautician: 'Sangeeta Ji',
        createdAt: getPastDateISO(15),
      },
    ],
    appointments: [
      {
        id: 'apt-101',
        customerId: 'cust-1',
        customerName: 'Priya Sharma',
        customerPhone: '9876500001',
        serviceIds: ['srv-1', 'srv-5'],
        serviceNames: ['Gold Radiance Facial', 'Signature Haircut & Blowdry'],
        totalPrice: 1898,
        requestedDate: getPastDateISO(14),
        assignedTime: '11:30 AM',
        status: 'Completed',
        notes: 'Loved the glow before sister engagement.',
        createdAt: getPastDateISO(15),
      },
      {
        id: 'apt-102',
        customerId: 'cust-1',
        customerName: 'Priya Sharma',
        customerPhone: '9876500001',
        serviceIds: ['srv-3'],
        serviceNames: ['Keratin & Moroccan Hair Spa'],
        totalPrice: 1499,
        requestedDate: getPastDateISO(4),
        assignedTime: '03:00 PM',
        status: 'Completed',
        notes: 'Regular monthly hair spa.',
        createdAt: getPastDateISO(5),
      },
      {
        id: 'apt-103',
        customerId: 'cust-2',
        customerName: 'Ananya Verma',
        customerPhone: '9876500002',
        serviceIds: ['srv-4', 'srv-6'],
        serviceNames: ['Luxury Gel Nail Art', 'De-Tan & Cleanup'],
        totalPrice: 1598,
        requestedDate: today,
        assignedTime: '12:00 PM',
        status: 'Confirmed',
        notes: 'Rose gold French tips please.',
        createdAt: getPastDateISO(1),
      },
      {
        id: 'apt-104',
        customerId: 'cust-3',
        customerName: 'Meera Patel',
        customerPhone: '9876500003',
        serviceIds: ['srv-2'],
        serviceNames: ['Royal Bridal Makeup'],
        totalPrice: 12500,
        requestedDate: today,
        assignedTime: null,
        status: 'Pending',
        notes: 'Need trial & final timing confirmation for evening function.',
        createdAt: today,
      },
      {
        id: 'apt-105',
        customerId: 'cust-1',
        customerName: 'Priya Sharma',
        customerPhone: '9876500001',
        serviceIds: ['srv-7'],
        serviceNames: ['Party Glam Makeup'],
        totalPrice: 2999,
        requestedDate: today,
        assignedTime: '04:30 PM',
        status: 'Confirmed',
        notes: 'Evening reception look.',
        createdAt: today,
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        customerId: 'cust-1',
        customerName: 'Priya Sharma',
        serviceName: 'Gold Radiance Facial',
        rating: 5,
        comment:
          'Sangeeta Ji and her team are so warm and professional! My skin was literally glowing for days after the Gold Radiance Facial.',
        ownerReply:
          'Thank you so much Priya! Always lovely having you at Sangeeta Beauty Parlour.',
        createdAt: getPastDateISO(10),
      },
      {
        id: 'rev-2',
        customerId: 'cust-2',
        customerName: 'Ananya Verma',
        serviceName: 'Keratin & Moroccan Hair Spa',
        rating: 5,
        comment:
          'Best hair spa in town! And I loved playing Snake on their website while waiting for my turn.',
        createdAt: getPastDateISO(3),
      },
      {
        id: 'rev-3',
        customerId: 'cust-3',
        customerName: 'Meera Patel',
        serviceName: 'Party Glam Makeup',
        rating: 4,
        comment:
          'Super clean hygiene, natural-looking base, and very punctual with the assigned time slot.',
        createdAt: getPastDateISO(1),
      },
    ],
  };
}

function readLocalFallback(): ParlourDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      const initial = createInitialData();
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw) as ParlourDatabase;
  } catch {
    return createInitialData();
  }
}

export async function readDatabase(): Promise<ParlourDatabase> {
  const clients = getSupabaseClients();
  for (const supabase of clients) {
    try {
      const { data, error } = await supabase
        .from('parlour_store')
        .select('data')
        .eq('id', 'main')
        .maybeSingle();

      if (!error && data?.data) {
        return data.data as ParlourDatabase;
      }

      // If table exists but 'main' row is empty, auto-seed it
      if (!error && !data) {
        const initial = createInitialData();
        await supabase.from('parlour_store').upsert({
          id: 'main',
          data: initial,
          updated_at: new Date().toISOString(),
        });
        return initial;
      }
    } catch {
      // Try next key or fall back
    }
  }

  return readLocalFallback();
}

export async function writeDatabase(db: ParlourDatabase): Promise<void> {
  const clients = getSupabaseClients();
  for (const supabase of clients) {
    try {
      const { error } = await supabase.from('parlour_store').upsert({
        id: 'main',
        data: db,
        updated_at: new Date().toISOString(),
      });
      if (!error) break;
    } catch {
      // Try next key
    }
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // Serverless environments (e.g. Vercel) have read-only fs; Supabase handles persistence
  }
}
