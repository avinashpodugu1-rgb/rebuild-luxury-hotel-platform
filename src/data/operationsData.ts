export interface BookingRecord {
  id: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  status: 'Confirmed' | 'Checked In' | 'Checked Out' | 'Cancelled' | 'Reserved' | 'Blocked' | 'Maintenance' | 'Cleaning' | 'Out Of Service';
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  specialRequests?: string;
  createdAt: string;
  vipStatus?: boolean;
  guestsCount?: number;
  adults?: number;
  children?: number;
  currentOccupancy?: number;
  corporateCompany?: string;
  corporateGst?: string;
  guestDetails?: GuestBookingDetails;
}

export interface GuestBookingDetails {
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  dateOfBirth?: string;
  phoneNumber: string;
  email: string;
  nationality: string;
  address: string;
  identityType: 'Aadhaar Card' | 'Passport' | 'Driving Licence' | 'Voter ID' | 'PAN Card' | 'Government Employee ID' | 'Military ID' | 'OCI Card' | 'Other Government Issued ID';
  identityNumber: string;
  identityFrontUrl?: string;
  identityBackUrl?: string;
  occupation?: string;
  companyName?: string;
  purposeOfVisit: 'Business' | 'Tourism' | 'Family' | 'Medical' | 'Conference' | 'Marriage' | 'Other';
  emergencyContactName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  specialRequests?: string;
  verificationStatus?: 'Pending' | 'Verified' | 'Rejected';
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface InvoiceRecord {
  id: string;
  bookingId: string;
  guestName: string;
  guestEmail: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  subtotal: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  gstAmount: number;
  totalDue: number;
  status: 'Paid' | 'Unpaid';
  issuedAt: string;
  items?: { description: string; amount: number; category: string }[];
  qrCodeUrl?: string;
}

export interface AutomationLog {
  id: string;
  bookingId?: string;
  trigger: string;
  action: string;
  channel: 'Email' | 'SMS' | 'Push Notification' | 'Webhook / Firestore';
  recipient: string;
  status: 'Success' | 'Queued' | 'Failed';
  timestamp: string;
  details: string;
}

export interface CalendarCellStatus {
  status: 'Available' | 'Booked' | 'Reserved' | 'Blocked' | 'Cleaning' | 'Out Of Service' | 'VIP Reservation' | 'Maintenance';
  bookingId?: string;
  guestName?: string;
  vipStatus?: boolean;
  notes?: string;
  paymentStatus?: 'Paid' | 'Pending' | 'Refunded';
  reservationStartTime?: string;
  reservationExpiryTime?: string;
}

export interface GuestProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string;
  idProofType: 'Passport' | 'National ID' | 'Driver License' | 'Visa';
  idProofNumber: string;
  nationality: string;
  address: string;
  previousVisits: number;
  emergencyContact: string;
  vipStatus: boolean;
  blacklisted: boolean;
  isCorporate: boolean;
  companyName?: string;
  companyGst?: string;
  specialRequests?: string;
  bookingId?: string;
  fullName?: string;
  age?: number;
  gender?: string;
  dateOfBirth?: string;
  identityType?: string;
  identityNumber?: string;
  identityFrontUrl?: string;
  identityBackUrl?: string;
  occupation?: string;
  purposeOfVisit?: string;
  emergencyContactName?: string;
  emergencyRelationship?: string;
  emergencyPhone?: string;
  verificationStatus?: 'Pending' | 'Verified' | 'Rejected';
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface HousekeepingTask {
  id: string;
  roomId: string;
  roomName: string;
  status: 'Pending' | 'Cleaning' | 'Inspection' | 'Available';
  assignedTo: string;
  priority: 'High' | 'Normal' | 'Low';
  remarks: string;
  timeStarted?: string;
  timeCompleted?: string;
  photos?: string[];
  performanceScore?: number;
}

export interface RoomServiceOrder {
  id: string;
  bookingId: string;
  guestName: string;
  roomName: string;
  items: { name: string; price: number; category: string; quantity: number }[];
  totalAmount: number;
  status: 'Pending' | 'Preparing' | 'Delivered' | 'Cancelled';
  createdAt: string;
  notes?: string;
}

export interface MaintenanceTicket {
  id: string;
  roomId: string;
  roomName: string;
  category: 'AC Repair' | 'Plumbing' | 'Electrical' | 'Painting' | 'Furniture' | 'Deep Cleaning' | 'Pest Control';
  priority: 'Urgent' | 'High' | 'Normal' | 'Low';
  assignedStaff: string;
  expectedCompletion: string;
  estimatedCost: number;
  status: 'Assigned' | 'In Progress' | 'Completed' | 'Pending Inspection';
  remarks: string;
  photos?: string[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Reception' | 'Housekeeping' | 'Manager' | 'Maintenance' | 'Accounts';
  phone: string;
  email: string;
  shift: 'Morning (6AM-2PM)' | 'Evening (2PM-10PM)' | 'Night (10PM-6AM)';
  attendance: 'Present' | 'Absent' | 'On Leave';
  performanceScore: number;
  permissions: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  module: 'Calendar' | 'Bookings' | 'Invoices' | 'Housekeeping' | 'Room Service' | 'Maintenance' | 'Guests' | 'Settings';
  action: string;
  createdBy: string;
  oldValue: string;
  newValue: string;
}

export interface ComplaintRecord {
  id: string;
  guestName: string;
  roomName: string;
  category: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'book-9001',
    guestId: 'guest-1',
    guestName: 'Lady Victoria Kensington',
    guestEmail: 'victoria@kensington.co.uk',
    guestPhone: '+44 20 7946 0912',
    roomId: 'room-101',
    roomName: 'The Royal Grand Suite',
    checkIn: '2026-04-10',
    checkOut: '2026-04-14',
    nights: 4,
    subtotal: 420000.00, // 4 nights @ 105,000 INR
    gstAmount: 75600.00, // 18% GST
    totalAmount: 495600.00,
    status: 'Confirmed',
    paymentStatus: 'Paid',
    specialRequests: 'Chilled Vintage Dom Pérignon upon arrival. Private elevator credentials ready.',
    createdAt: '2026-03-28T14:20:00Z',
    vipStatus: true,
    guestsCount: 2
  },
  {
    id: 'book-9002',
    guestId: 'guest-2',
    guestName: 'Count Alexander Von Stern',
    guestEmail: 'alexander.stern@wealth.ch',
    guestPhone: '+41 44 668 1800',
    roomId: 'room-102',
    roomName: 'Imperial Penthouse Loft',
    checkIn: '2026-04-15',
    checkOut: '2026-04-18',
    nights: 3,
    subtotal: 246000.00, // 3 nights @ 82,000 INR
    gstAmount: 44280.00,
    totalAmount: 290280.00,
    status: 'Reserved',
    paymentStatus: 'Paid',
    specialRequests: 'Late check-out requested (4:00 PM). Ensure plunge pool heated to 32°C.',
    createdAt: '2026-03-29T10:15:00Z',
    vipStatus: true,
    guestsCount: 3
  },
  {
    id: 'book-9003',
    guestId: 'guest-3',
    guestName: 'Elena Rostova',
    guestEmail: 'elena.r@ballet.ru',
    guestPhone: '+33 1 42 68 55 00',
    roomId: 'room-103',
    roomName: 'Elysian Deluxe Sanctuary',
    checkIn: '2026-03-20',
    checkOut: '2026-03-23',
    nights: 3,
    subtotal: 165000.00, // 3 nights @ 55,000 INR
    gstAmount: 29700.00,
    totalAmount: 194700.00,
    status: 'Checked Out',
    paymentStatus: 'Paid',
    specialRequests: 'Quiet room near corner.',
    createdAt: '2026-03-12T08:30:00Z',
    vipStatus: false,
    guestsCount: 2
  }
];

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: 'INV-202604-ROYAL01',
    bookingId: 'book-9001',
    guestName: 'Lady Victoria Kensington',
    guestEmail: 'victoria@kensington.co.uk',
    roomName: 'The Royal Grand Suite',
    checkIn: '2026-04-10',
    checkOut: '2026-04-14',
    subtotal: 420000.00,
    gstRate: 0.18,
    cgst: 37800.00,
    sgst: 37800.00,
    gstAmount: 75600.00,
    totalDue: 495600.00,
    status: 'Paid',
    issuedAt: '2026-03-28T14:20:05Z',
    items: [
      { description: 'Room Stay: The Royal Grand Suite (4 Nights)', amount: 420000.00, category: 'Room Rate' }
    ]
  },
  {
    id: 'INV-202604-PENT02',
    bookingId: 'book-9002',
    guestName: 'Count Alexander Von Stern',
    guestEmail: 'alexander.stern@wealth.ch',
    roomName: 'Imperial Penthouse Loft',
    checkIn: '2026-04-15',
    checkOut: '2026-04-18',
    subtotal: 246000.00,
    gstRate: 0.18,
    cgst: 22140.00,
    sgst: 22140.00,
    gstAmount: 44280.00,
    totalDue: 290280.00,
    status: 'Paid',
    issuedAt: '2026-03-29T10:15:10Z',
    items: [
      { description: 'Room Stay: Imperial Penthouse Loft (3 Nights)', amount: 246000.00, category: 'Room Rate' }
    ]
  }
];

export const INITIAL_AUTOMATION_LOGS: AutomationLog[] = [
  {
    id: 'log-101',
    bookingId: 'book-9001',
    trigger: 'Booking Created (Presidential Suite)',
    action: 'VIP Concierge Alert & Private Butler Assignment',
    channel: 'Email',
    recipient: 'concierge@srinirvanaplaza.com',
    status: 'Success',
    timestamp: '2026-03-28T14:20:01Z',
    details: 'Dispatched instant priority notification to Senior Butler Jean-Luc for Lady Victoria Kensington.'
  },
  {
    id: 'log-102',
    bookingId: 'book-9001',
    trigger: 'Booking Created (All Rooms)',
    action: 'Automated 18% GST Invoice & Payment Receipt',
    channel: 'Email',
    recipient: 'victoria@kensington.co.uk',
    status: 'Success',
    timestamp: '2026-03-28T14:20:05Z',
    details: 'Generated Tax Invoice INV-202604-ROYAL01 with CGST (₹37,800) and SGST (₹37,800) breakdown.'
  },
  {
    id: 'log-103',
    bookingId: 'book-9001',
    trigger: 'Booking Confirmation',
    action: 'SMS Instant Confirmation Dispatch',
    channel: 'SMS',
    recipient: '+44 20 7946 0912',
    status: 'Success',
    timestamp: '2026-03-28T14:20:06Z',
    details: "Sent SMS: Sri Nirvana Plaza reservation #book-9001 confirmed for Apr 10, 2026."
  },
  {
    id: 'log-104',
    bookingId: 'book-9002',
    trigger: 'Check-In Scheduled (24 Hours Prior)',
    action: 'Automated Mobile Check-In & Digital Key Push',
    channel: 'Push Notification',
    recipient: 'Count Alexander Von Stern (Device App)',
    status: 'Success',
    timestamp: '2026-03-29T10:15:15Z',
    details: 'Triggered mobile wallet boarding pass and express digital elevator unlock invitation.'
  }
];

export const INITIAL_GUESTS: GuestProfile[] = [
  {
    id: 'guest-1',
    name: 'Lady Victoria Kensington',
    email: 'victoria@kensington.co.uk',
    phone: '+44 20 7946 0912',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    idProofType: 'Passport',
    idProofNumber: 'UK-89920194',
    nationality: 'United Kingdom',
    address: '42 Kensington Palace Gardens, London, W8 4QQ, UK',
    previousVisits: 14,
    emergencyContact: 'Lord Charles Kensington (+44 20 7946 0911)',
    vipStatus: true,
    blacklisted: false,
    isCorporate: true,
    companyName: 'Kensington Holdings Plc',
    companyGst: 'GB992837482',
    specialRequests: 'Feather-free bedding, Chilled Dom Pérignon on check-in'
  },
  {
    id: 'guest-2',
    name: 'Count Alexander Von Stern',
    email: 'alexander.stern@wealth.ch',
    phone: '+41 44 668 1800',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    idProofType: 'Passport',
    idProofNumber: 'CH-4892011',
    nationality: 'Switzerland',
    address: 'Paradeplatz 8, 8001 Zürich, Switzerland',
    previousVisits: 8,
    emergencyContact: 'Countess Martha Von Stern (+41 44 668 1801)',
    vipStatus: true,
    blacklisted: false,
    isCorporate: false,
    specialRequests: 'Ensure plunge pool heated to 32°C'
  },
  {
    id: 'guest-3',
    name: 'Elena Rostova',
    email: 'elena.r@ballet.ru',
    phone: '+33 1 42 68 55 00',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    idProofType: 'Visa',
    idProofNumber: 'FR-V-9920192',
    nationality: 'France',
    address: '15 Rue de la Paix, 75002 Paris, France',
    previousVisits: 2,
    emergencyContact: 'Dmitri Rostov (+33 1 42 68 55 01)',
    vipStatus: false,
    blacklisted: false,
    isCorporate: false
  }
];

export const INITIAL_HOUSEKEEPING: HousekeepingTask[] = [
  {
    id: 'hk-1',
    roomId: 'room-101',
    roomName: 'The Royal Grand Suite',
    status: 'Available',
    assignedTo: 'Maria L.',
    priority: 'High',
    remarks: 'Bespoke turn-down service completed. Jacuzzi sanitized.',
    timeStarted: '2026-03-31T09:00:00Z',
    timeCompleted: '2026-03-31T10:15:00Z',
    photos: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80'],
    performanceScore: 4.95
  },
  {
    id: 'hk-2',
    roomId: 'room-102',
    roomName: 'Imperial Penthouse Loft',
    status: 'Cleaning',
    assignedTo: 'Jean P.',
    priority: 'Normal',
    remarks: 'Deep cleaning terrace and plunge pool filtration check.',
    timeStarted: '2026-03-31T11:00:00Z'
  },
  {
    id: 'hk-3',
    roomId: 'room-103',
    roomName: 'Elysian Deluxe Sanctuary',
    status: 'Inspection',
    assignedTo: 'Claire D.',
    priority: 'Low',
    remarks: 'Awaiting supervisor sign-off after linen change.'
  }
];

export const INITIAL_ROOM_SERVICE: RoomServiceOrder[] = [
  {
    id: 'RSO-8821',
    bookingId: 'book-9001',
    guestName: 'Lady Victoria Kensington',
    roomName: 'The Royal Grand Suite',
    items: [
      { name: 'Vintage Dom Pérignon 2012', price: 38000, category: 'Mini Bar', quantity: 1 },
      { name: 'Truffle & Caviar Breakfast Selection', price: 15000, category: 'Food', quantity: 2 }
    ],
    totalAmount: 68000,
    status: 'Delivered',
    createdAt: '2026-03-31T08:30:00Z',
    notes: 'Delivered by Butler Jean-Luc'
  },
  {
    id: 'RSO-8822',
    bookingId: 'book-9002',
    guestName: 'Count Alexander Von Stern',
    roomName: 'Imperial Penthouse Loft',
    items: [
      { name: 'Express Dry Cleaning & Pressing (Suit)', price: 8000, category: 'Laundry', quantity: 1 },
      { name: 'Private Limousine Airport Transfer', price: 18500, category: 'Taxi / Airport Pickup', quantity: 1 }
    ],
    totalAmount: 26500,
    status: 'Preparing',
    createdAt: '2026-03-31T10:45:00Z',
    notes: 'Airport pickup scheduled for 4:30 PM'
  }
];

export const INITIAL_MAINTENANCE: MaintenanceTicket[] = [
  {
    id: 'MT-401',
    roomId: 'room-104',
    roomName: 'Verdant Garden Pavilion Villa',
    category: 'AC Repair',
    priority: 'High',
    assignedStaff: 'Jacques Moreau (HVAC Spec)',
    expectedCompletion: '2026-04-01T16:00:00Z',
    estimatedCost: 29500,
    status: 'In Progress',
    remarks: 'Re-gassing refrigerant and replacing air purification filter.',
    photos: ['https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=400&q=80']
  },
  {
    id: 'MT-402',
    roomId: 'room-102',
    roomName: 'Imperial Penthouse Loft',
    category: 'Plumbing',
    priority: 'Normal',
    assignedStaff: 'Luc Bernard',
    expectedCompletion: '2026-04-02T12:00:00Z',
    estimatedCost: 15000,
    status: 'Assigned',
    remarks: 'Calibrating heated plunge pool automated thermostat sensor.'
  }
];

export const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'staff-1',
    name: 'Jean-Luc Picard',
    role: 'Manager',
    phone: '+33 1 42 68 00 01',
    email: 'jeanluc@srinirvanaplaza.com',
    shift: 'Morning (6AM-2PM)',
    attendance: 'Present',
    performanceScore: 4.98,
    permissions: ['All Modules', 'Financial Overrides', 'VIP Concierge']
  },
  {
    id: 'staff-2',
    name: 'Maria Laurent',
    role: 'Housekeeping',
    phone: '+33 1 42 68 00 02',
    email: 'maria.l@srinirvanaplaza.com',
    shift: 'Morning (6AM-2PM)',
    attendance: 'Present',
    performanceScore: 4.95,
    permissions: ['Housekeeping', 'Calendar View']
  },
  {
    id: 'staff-3',
    name: 'Jacques Moreau',
    role: 'Maintenance',
    phone: '+33 1 42 68 00 03',
    email: 'jacques.m@srinirvanaplaza.com',
    shift: 'Evening (2PM-10PM)',
    attendance: 'Present',
    performanceScore: 4.90,
    permissions: ['Maintenance', 'Room Status']
  },
  {
    id: 'staff-4',
    name: 'Sophie Marceau',
    role: 'Reception',
    phone: '+33 1 42 68 00 04',
    email: 'sophie@srinirvanaplaza.com',
    shift: 'Evening (2PM-10PM)',
    attendance: 'Present',
    performanceScore: 4.96,
    permissions: ['Bookings', 'Guests', 'Invoices', 'Calendar']
  },
  {
    id: 'staff-5',
    name: 'Antoine Dupont',
    role: 'Accounts',
    phone: '+33 1 42 68 00 05',
    email: 'antoine@srinirvanaplaza.com',
    shift: 'Morning (6AM-2PM)',
    attendance: 'On Leave',
    performanceScore: 4.92,
    permissions: ['Invoices', 'Revenue', 'Reports']
  }
];

export const INITIAL_COMPLAINTS: ComplaintRecord[] = [
  {
    id: 'CMP-101',
    guestName: 'Count Alexander Von Stern',
    roomName: 'Imperial Penthouse Loft',
    category: 'Room Service Delay',
    description: 'Dry cleaning return was delayed by 15 minutes prior to evening gala.',
    status: 'Resolved',
    createdAt: '2026-03-30T18:00:00Z'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'AUD-9901',
    timestamp: '2026-03-31T11:20:00Z',
    module: 'Calendar',
    action: 'Room Status Blocked for Maintenance',
    createdBy: 'Jean-Luc Picard (Manager)',
    oldValue: 'Available',
    newValue: 'Maintenance (AC Repair)'
  },
  {
    id: 'AUD-9902',
    timestamp: '2026-03-31T10:15:00Z',
    module: 'Housekeeping',
    action: 'Housekeeping Inspection Signed Off',
    createdBy: 'Maria Laurent (Housekeeping)',
    oldValue: 'Cleaning',
    newValue: 'Available'
  },
  {
    id: 'AUD-9903',
    timestamp: '2026-03-31T08:30:00Z',
    module: 'Room Service',
    action: 'Charge Added to Invoice INV-202604-ROYAL01',
    createdBy: 'Sophie Marceau (Reception)',
    oldValue: '₹4,95,600 Total',
    newValue: '₹5,75,840 Total (+ Room Service ₹68,000 + 18% GST)'
  }
];

export const INITIAL_SETTINGS = {
  hotelName: "Sri Nirvana Plaza Luxury Hotel & Residences",
  address: "1 Avenue des Champs-Élysées, 75008 Paris / Global Plaza",
  gstin: "FR88992837482",
  invoicePrefix: "INV-2026",
  defaultGstRate: 18,
  checkInTime: "3:00 PM",
  checkOutTime: "12:00 PM",
  cancellationPolicy: "Free cancellation up to 48 hours before check-in. 100% charge thereafter.",
  occupancyValidationRule: "Strict enforcement of suite capacity limits. No over-occupancy allowed.",
  paymentMethods: ["Credit Card (Visa/Mastercard/Amex/RuPay)", "UPI / Net Banking / Corporate Billing", "Cryptocurrency (USDC/BTC)"]
};
