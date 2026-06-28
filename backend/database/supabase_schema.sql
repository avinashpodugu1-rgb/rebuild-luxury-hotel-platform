-- Sri Nirvana Plaza Enterprise PMS - Supabase PostgreSQL schema
-- Enable Realtime in Supabase dashboard for: bookings, invoices, calendar_data,
-- guests, housekeeping_tasks, maintenance_tickets, audit_logs, room_service_orders.

create table if not exists guests (
  id text primary key,
  name text not null,
  email text unique not null,
  phone text,
  photo text,
  idProofType text,
  idProofNumber text,
  nationality text,
  address text,
  previousVisits integer default 0,
  emergencyContact text,
  vipStatus boolean default false,
  blacklisted boolean default false,
  isCorporate boolean default false,
  companyName text,
  companyGst text,
  specialRequests text,
  bookingId text,
  fullName text,
  age integer,
  gender text,
  dateOfBirth date,
  identityType text,
  identityNumber text,
  identityFrontUrl text,
  identityBackUrl text,
  occupation text,
  purposeOfVisit text,
  emergencyContactName text,
  emergencyRelationship text,
  emergencyPhone text,
  verificationStatus text default 'Pending',
  verifiedBy text,
  verifiedAt timestamptz,
  created_at timestamptz default now()
);

create table if not exists bookings (
  id text primary key,
  guestId text,
  guestName text not null,
  guestEmail text not null,
  guestPhone text,
  roomId text not null,
  roomName text not null,
  checkIn date not null,
  checkOut date not null,
  nights integer not null,
  subtotal numeric(12,2) not null,
  gstAmount numeric(12,2) not null,
  totalAmount numeric(12,2) not null,
  status text not null,
  paymentStatus text not null,
  specialRequests text,
  createdAt timestamptz default now(),
  vipStatus boolean default false,
  guestsCount integer default 1,
  adults integer default 1,
  children integer default 0,
  currentOccupancy integer default 1,
  corporateCompany text,
  corporateGst text,
  guestDetails jsonb default '{}'::jsonb
);

create table if not exists invoices (
  id text primary key,
  bookingId text references bookings(id) on delete cascade,
  guestName text not null,
  guestEmail text not null,
  roomName text not null,
  checkIn date,
  checkOut date,
  subtotal numeric(12,2) not null,
  gstRate numeric(5,4) default 0.18,
  cgst numeric(12,2) default 0,
  sgst numeric(12,2) default 0,
  gstAmount numeric(12,2) not null,
  totalDue numeric(12,2) not null,
  status text not null,
  issuedAt timestamptz default now(),
  items jsonb default '[]'::jsonb,
  qrCodeUrl text
);

create table if not exists calendar_data (
  id text primary key,
  roomId text not null,
  dateStr date not null,
  status text not null,
  bookingId text,
  guestName text,
  vipStatus boolean default false,
  notes text,
  paymentStatus text,
  reservationStartTime timestamptz,
  reservationExpiryTime timestamptz,
  updated_at timestamptz default now(),
  unique(roomId, dateStr)
);

create table if not exists housekeeping_tasks (
  id text primary key,
  roomId text not null,
  roomName text not null,
  status text not null,
  assignedTo text,
  priority text,
  remarks text,
  timeStarted timestamptz,
  timeCompleted timestamptz,
  photos jsonb default '[]'::jsonb,
  performanceScore numeric(3,2)
);

create table if not exists maintenance_tickets (
  id text primary key,
  roomId text not null,
  roomName text not null,
  category text not null,
  priority text not null,
  assignedStaff text,
  expectedCompletion timestamptz,
  estimatedCost numeric(12,2) default 0,
  status text not null,
  remarks text,
  photos jsonb default '[]'::jsonb
);

create table if not exists room_service_orders (
  id text primary key,
  bookingId text references bookings(id) on delete cascade,
  guestName text,
  roomName text,
  items jsonb default '[]'::jsonb,
  totalAmount numeric(12,2) not null,
  status text not null,
  createdAt timestamptz default now(),
  notes text
);

create table if not exists audit_logs (
  id text primary key,
  timestamp timestamptz default now(),
  module text not null,
  action text not null,
  createdBy text,
  oldValue text,
  newValue text
);

create index if not exists idx_bookings_room_dates on bookings(roomId, checkIn, checkOut);
create index if not exists idx_bookings_guest_email on bookings(guestEmail);
create index if not exists idx_calendar_room_date on calendar_data(roomId, dateStr);
create index if not exists idx_calendar_status on calendar_data(status);
create index if not exists idx_invoices_booking on invoices(bookingId);
create index if not exists idx_guests_booking on guests(bookingId);
create index if not exists idx_guests_identity on guests(identityType, identityNumber);

-- Supabase Storage bucket recommendation:
-- create bucket guest-documents (private or authenticated-read depending on policy).
-- Store front/back identity files under identity-documents/{booking_id}/.
-- Restrict access to receptionist, manager, and super admin roles through RLS/storage policies.

-- Recommended RLS setup:
-- alter table bookings enable row level security;
-- alter table invoices enable row level security;
-- alter table guests enable row level security;
-- Create role-based policies for customer, reception, housekeeping, maintenance, accounts, and manager users.
