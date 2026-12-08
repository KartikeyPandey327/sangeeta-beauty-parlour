export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Rescheduled' | 'Completed' | 'Cancelled';

export interface ServiceItem {
  id: string;
  name: string;
  category: 'Hair' | 'Facial & Skin' | 'Bridal & Makeup' | 'Nails & Spa';
  price: number;
  durationMins: number;
  available: boolean;
  description: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  password: string;
  skinNotes?: string;
  preferredBeautician?: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  serviceIds: string[];
  serviceNames: string[];
  totalPrice: number;
  requestedDate: string; // YYYY-MM-DD
  assignedTime: string | null; // e.g., "11:30 AM"
  status: AppointmentStatus;
  notes?: string;
  isWalkIn?: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  customerId: string;
  customerName: string;
  serviceName: string;
  rating: number; // 1-5
  comment: string;
  ownerReply?: string;
  createdAt: string;
}

export interface ParlourSettings {
  name: string;
  tagline: string;
  isOpen: boolean;
  openingHours: string;
  phone: string;
  whatsapp: string;
  address: string;
  ownerPin: string;
}

export interface ParlourDatabase {
  settings: ParlourSettings;
  services: ServiceItem[];
  customers: Customer[];
  appointments: Appointment[];
  reviews: Review[];
}
