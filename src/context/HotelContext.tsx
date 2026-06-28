import React, { createContext, useContext, useState, useEffect } from 'react';
import { Room, ROOMS_DATA, Review, INITIAL_REVIEWS } from '../data/hotelData';
import { 
  BookingRecord, 
  InvoiceRecord, 
  AutomationLog, 
  CalendarCellStatus, 
  GuestProfile, 
  HousekeepingTask, 
  RoomServiceOrder, 
  MaintenanceTicket, 
  StaffMember, 
  AuditLog, 
  GuestBookingDetails,
  ComplaintRecord,
  INITIAL_BOOKINGS, 
  INITIAL_INVOICES, 
  INITIAL_AUTOMATION_LOGS,
  INITIAL_GUESTS,
  INITIAL_HOUSEKEEPING,
  INITIAL_ROOM_SERVICE,
  INITIAL_MAINTENANCE,
  INITIAL_STAFF,
  INITIAL_COMPLAINTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SETTINGS
} from '../data/operationsData';
import { authService, User } from '../services/authService';
import { calculateGST, downloadInvoicePDFLocally } from '../utils/invoiceHelper';
import { api } from '../services/api';
import { supabaseService } from '../services/supabase';

interface HotelContextType {
  activePage: 'landing' | 'login' | 'home' | 'admin' | 'detail';
  setActivePage: (page: 'landing' | 'login' | 'home' | 'admin' | 'detail') => void;
  selectedRecordId: string | null;
  setSelectedRecordId: (id: string | null) => void;
  selectedRecordType: 'room' | 'booking' | 'invoice' | 'log' | 'guest' | 'staff' | 'task' | 'maintenance' | null;
  setSelectedRecordType: (type: any) => void;
  rooms: Room[];
  bookings: BookingRecord[];
  invoices: InvoiceRecord[];
  automationLogs: AutomationLog[];
  reviews: Review[];
  user: User | null;
  login: () => void;
  loginCustomer: (email: string, password: string) => void;
  registerCustomer: (payload: { name: string; email: string; password: string; phone?: string }) => void;
  loginAdmin: (email: string, password: string) => void;
  logout: () => void;
  createBooking: (roomId: string, checkIn: string, checkOut: string, specialRequests?: string, guestsCount?: number, corporateDetails?: { isCorporate: boolean; companyName?: string; companyGst?: string }, guestDetails?: GuestBookingDetails, identityFiles?: { front?: File | null; back?: File | null }) => Promise<BookingRecord>;
  triggerAutomationTest: (triggerName: string) => void;
  openDetail: (type: any, id: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterRoomType: string;
  setFilterRoomType: (type: string) => void;
  
  // Enterprise PMS Extensions
  calendarData: Record<string, Record<string, CalendarCellStatus>>;
  updateCalendarStatus: (roomId: string, dateStr: string, status: CalendarCellStatus['status'], details?: Partial<CalendarCellStatus>) => void;
  guests: GuestProfile[];
  addOrUpdateGuest: (guest: Partial<GuestProfile>) => void;
  housekeepingTasks: HousekeepingTask[];
  updateHousekeepingTask: (taskId: string, status: HousekeepingTask['status'], remarks?: string, assignedTo?: string) => void;
  roomServiceOrders: RoomServiceOrder[];
  addRoomServiceOrder: (bookingId: string, items: RoomServiceOrder['items'], notes?: string) => void;
  maintenanceTickets: MaintenanceTicket[];
  addMaintenanceTicket: (ticket: Partial<MaintenanceTicket>) => void;
  updateMaintenanceStatus: (ticketId: string, status: MaintenanceTicket['status'], remarks?: string) => void;
  staffMembers: StaffMember[];
  updateStaffAttendance: (staffId: string, attendance: StaffMember['attendance'], shift?: StaffMember['shift']) => void;
  auditLogs: AuditLog[];
  complaints: ComplaintRecord[];
  resolveComplaint: (id: string) => void;
  settings: typeof INITIAL_SETTINGS;
  updateSettings: (newSettings: Partial<typeof INITIAL_SETTINGS>) => void;
  handleCheckIn: (bookingId: string) => void;
  handleCheckOut: (bookingId: string) => void;
  cancelBooking: (bookingId: string) => void;
  verifyGuestIdentity: (bookingId: string) => void;
}

const HotelContext = createContext<HotelContextType | undefined>(undefined);

// Generate mock initial calendar grid for current & next 14 days
const generateInitialCalendar = (rooms: Room[], bookings: BookingRecord[]) => {
  const grid: Record<string, Record<string, CalendarCellStatus>> = {};
  const today = new Date();
  
  rooms.forEach(room => {
    grid[room.id] = {};
    for (let i = -2; i <= 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      grid[room.id][dateStr] = { status: 'Available' };
    }
  });

  bookings.forEach(b => {
    if (!grid[b.roomId]) grid[b.roomId] = {};
    const start = new Date(b.checkIn);
    const end = new Date(b.checkOut);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const ds = d.toISOString().split('T')[0];
      if (grid[b.roomId][ds]) {
        let st: CalendarCellStatus['status'] = 'Booked';
        if (b.status === 'Reserved') st = 'Reserved';
        if (b.status === 'Checked In') st = 'Booked';
        if (b.status === 'Blocked') st = 'Blocked';
        if (b.status === 'Maintenance') st = 'Maintenance';
        if (b.status === 'Cleaning') st = 'Cleaning';
        if (b.vipStatus && st === 'Booked') st = 'VIP Reservation';
        
        grid[b.roomId][ds] = {
          status: st,
          bookingId: b.id,
          guestName: b.guestName,
          vipStatus: b.vipStatus,
          paymentStatus: b.paymentStatus
        };
      }
    }
  });

  // Add specific cleaning / maintenance examples on today
  const todayStr = today.toISOString().split('T')[0];
  if (grid['room-102']) grid['room-102'][todayStr] = { status: 'Cleaning', notes: 'Terrace deep cleaning' };
  if (grid['room-104']) grid['room-104'][todayStr] = { status: 'Maintenance', notes: 'AC filter replacement' };

  return grid;
};

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<'landing' | 'login' | 'home' | 'admin' | 'detail'>(() => authService.getCurrentUser() ? 'home' : 'landing');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [selectedRecordType, setSelectedRecordType] = useState<any>(null);
  
  const [rooms, setRooms] = useState<Room[]>(ROOMS_DATA);
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [automationLogs, setAutomationLogs] = useState<AutomationLog[]>(INITIAL_AUTOMATION_LOGS);
  const [reviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [user, setUser] = useState<User | null>(authService.getCurrentUser());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRoomType, setFilterRoomType] = useState('All');

  // Enterprise PMS State
  const [calendarData, setCalendarData] = useState<Record<string, Record<string, CalendarCellStatus>>>(() => generateInitialCalendar(ROOMS_DATA, INITIAL_BOOKINGS));
  const [guests, setGuests] = useState<GuestProfile[]>(INITIAL_GUESTS);
  const [housekeepingTasks, setHousekeepingTasks] = useState<HousekeepingTask[]>(INITIAL_HOUSEKEEPING);
  const [roomServiceOrders, setRoomServiceOrders] = useState<RoomServiceOrder[]>(INITIAL_ROOM_SERVICE);
  const [maintenanceTickets, setMaintenanceTickets] = useState<MaintenanceTicket[]>(INITIAL_MAINTENANCE);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>(INITIAL_STAFF);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>(INITIAL_COMPLAINTS);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);

  // Restore stored database records from Supabase / localStorage mirror
  useEffect(() => {
    supabaseService.loadDatabase().then(data => {
      if (data.bookings?.length) setBookings(data.bookings);
      if (data.invoices?.length) setInvoices(data.invoices);
      if (data.guests?.length) setGuests(data.guests);
      if (data.housekeepingTasks?.length) setHousekeepingTasks(data.housekeepingTasks);
      if (data.maintenanceTickets?.length) setMaintenanceTickets(data.maintenanceTickets);
      if (data.auditLogs?.length) setAuditLogs(data.auditLogs);
      if (data.calendarOverrides && Object.keys(data.calendarOverrides).length) {
        setCalendarData(prev => {
          const updated = { ...prev };
          Object.entries(data.calendarOverrides).forEach(([rmId, dateMap]: any) => {
            updated[rmId] = { ...(updated[rmId] || {}), ...dateMap };
          });
          return updated;
        });
      }
    });

    const unsubscribe = supabaseService.subscribeToHotelRealtime(payload => {
      const row = payload.new;
      if (!row && payload.eventType !== 'DELETE') return;

      if (payload.table === 'bookings') {
        setBookings(prev => payload.eventType === 'DELETE'
          ? prev.filter(b => b.id !== payload.old?.id)
          : [row, ...prev.filter(b => b.id !== row.id)]);
      }

      if (payload.table === 'invoices') {
        setInvoices(prev => payload.eventType === 'DELETE'
          ? prev.filter(inv => inv.id !== payload.old?.id)
          : [row, ...prev.filter(inv => inv.id !== row.id)]);
      }

      if (payload.table === 'guests') {
        setGuests(prev => payload.eventType === 'DELETE'
          ? prev.filter(g => g.id !== payload.old?.id)
          : [row, ...prev.filter(g => g.id !== row.id)]);
      }

      if (payload.table === 'housekeeping_tasks') {
        setHousekeepingTasks(prev => payload.eventType === 'DELETE'
          ? prev.filter(t => t.id !== payload.old?.id)
          : [row, ...prev.filter(t => t.id !== row.id)]);
      }

      if (payload.table === 'maintenance_tickets') {
        setMaintenanceTickets(prev => payload.eventType === 'DELETE'
          ? prev.filter(t => t.id !== payload.old?.id)
          : [row, ...prev.filter(t => t.id !== row.id)]);
      }

      if (payload.table === 'audit_logs' && row) {
        setAuditLogs(prev => [row, ...prev.filter(log => log.id !== row.id)]);
      }

      if (payload.table === 'calendar_data' && row) {
        const roomId = row.roomId || row.room_id;
        const dateStr = row.dateStr || row.date_str;
        if (!roomId || !dateStr) return;
        setCalendarData(prev => ({
          ...prev,
          [roomId]: {
            ...(prev[roomId] || {}),
            [dateStr]: {
              status: row.status,
              bookingId: row.bookingId || row.booking_id,
              guestName: row.guestName || row.guest_name,
              vipStatus: row.vipStatus || row.vip_status,
              notes: row.notes,
              paymentStatus: row.paymentStatus || row.payment_status,
              reservationStartTime: row.reservationStartTime || row.reservation_start_time,
              reservationExpiryTime: row.reservationExpiryTime || row.reservation_expiry_time
            }
          }
        }));
      }
    });

    return unsubscribe;
  }, []);

  // Release expired customer temporary reservations without reloading the page.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setCalendarData(prev => {
        let changed = false;
        const next: Record<string, Record<string, CalendarCellStatus>> = { ...prev };

        Object.entries(prev).forEach(([roomId, dateMap]) => {
          Object.entries(dateMap).forEach(([dateStr, cell]) => {
            if (cell.status === 'Reserved' && cell.paymentStatus === 'Pending' && cell.reservationExpiryTime) {
              if (new Date(cell.reservationExpiryTime).getTime() < now) {
                changed = true;
                next[roomId] = {
                  ...(next[roomId] || {}),
                  [dateStr]: { status: 'Available', notes: 'Expired reservation released automatically' }
                };
                supabaseService.saveCalendarCell(roomId, dateStr, next[roomId][dateStr]).catch(() => {});
              }
            }
          });
        });

        return changed ? next : prev;
      });
    }, 30000);

    return () => window.clearInterval(timer);
  }, []);

  const addAudit = (module: AuditLog['module'], action: string, oldVal: string, newVal: string) => {
    const log: AuditLog = {
      id: `AUD-${Math.floor(10000 + Math.random() * 90000)}`,
      timestamp: new Date().toISOString(),
      module,
      action,
      createdBy: `${user?.name || 'Admin'} (${user?.role || 'Manager'})`,
      oldValue: oldVal,
      newValue: newVal
    };
    setAuditLogs(prev => [log, ...prev]);
    supabaseService.saveAuditLog(log).catch(() => {});
  };

  const isCalendarRangeBookable = (roomId: string, checkIn: string, checkOut: string, guestName: string) => {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    for (let d = new Date(d1); d <= d2; d.setDate(d.getDate() + 1)) {
      const ds = d.toISOString().split('T')[0];
      const cell = calendarData[roomId]?.[ds];
      if (!cell || cell.status === 'Available') continue;

      const ownPendingHold = cell.status === 'Reserved'
        && cell.paymentStatus === 'Pending'
        && (!cell.guestName || cell.guestName === guestName || cell.guestName === 'Customer Hold (15m)');

      if (!ownPendingHold) return false;
    }
    return true;
  };

  const login = () => {
    const u = authService.loginWithGoogle();
    setUser(u);
    setActivePage('home');
  };

  const loginCustomer = (email: string, password: string) => {
    const u = authService.loginCustomer(email, password);
    setUser(u);
    setActivePage('home');
  };

  const registerCustomer = (payload: { name: string; email: string; password: string; phone?: string }) => {
    const u = authService.registerCustomer(payload);
    setUser(u);
    setActivePage('home');
  };

  const loginAdmin = (email: string, password: string) => {
    const u = authService.loginAdmin(email, password);
    setUser(u);
    setActivePage('admin');
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setActivePage('landing');
  };

  const openDetail = (type: any, id: string) => {
    setSelectedRecordType(type);
    setSelectedRecordId(id);
    setActivePage('detail');
  };

  // Real-time Calendar update (Highest Priority requirement)
  const updateCalendarStatus = (roomId: string, dateStr: string, status: CalendarCellStatus['status'], details?: Partial<CalendarCellStatus>) => {
    const oldStatus = calendarData[roomId]?.[dateStr]?.status || 'Available';
    setCalendarData(prev => ({
      ...prev,
      [roomId]: {
        ...(prev[roomId] || {}),
        [dateStr]: {
          ...(prev[roomId]?.[dateStr] || {}),
          status,
          ...details
        }
      }
    }));

    // Keep room status synced if updated on today
    const todayStr = new Date().toISOString().split('T')[0];
    if (dateStr === todayStr) {
      setRooms(prev => prev.map(r => {
        if (r.id === roomId) {
          let rmSt: Room['status'] = 'Available';
          if (status === 'Booked' || status === 'VIP Reservation') rmSt = 'Occupied';
          if (status === 'Reserved') rmSt = 'Reserved';
          if (status === 'Maintenance' || status === 'Out Of Service' || status === 'Blocked' || status === 'Cleaning') rmSt = 'Maintenance';
          return { ...r, status: rmSt };
        }
        return r;
      }));
    }

    supabaseService.saveCalendarCell(roomId, dateStr, { status, ...details }).catch(() => {});
    addAudit('Calendar', `Calendar Status update on ${roomId} [${dateStr}]`, oldStatus, status);
  };

  const createBooking = async (roomId: string, checkIn: string, checkOut: string, specialRequests?: string, guestsCount = 2, corporateDetails?: { isCorporate: boolean; companyName?: string; companyGst?: string }, guestDetails?: GuestBookingDetails, identityFiles?: { front?: File | null; back?: File | null }) => {
    const room = rooms.find(r => r.id === roomId) || rooms[0];
    const guestName = guestDetails?.fullName || user?.name || 'Valued Guest';

    if (guestsCount > room.capacity) {
      throw new Error(`Maximum occupancy exceeded. ${room.name} allows ${room.capacity} guests.`);
    }

    if (!isCalendarRangeBookable(roomId, checkIn, checkOut, guestName)) {
      throw new Error('This room is no longer available for the selected dates. Please choose another room.');
    }

    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const nights = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24)));
    const subtotal = room.pricePerNight * nights;
    const gstCalc = calculateGST(subtotal, settings.defaultGstRate / 100);
    const bookingId = `book-${Math.floor(1000 + Math.random() * 9000)}`;

    const identityFrontUrl = identityFiles?.front ? await supabaseService.uploadIdentityDocument(identityFiles.front, bookingId, 'front') : guestDetails?.identityFrontUrl;
    const identityBackUrl = identityFiles?.back ? await supabaseService.uploadIdentityDocument(identityFiles.back, bookingId, 'back') : guestDetails?.identityBackUrl;
    const verifiedGuestDetails = guestDetails ? {
      ...guestDetails,
      identityFrontUrl,
      identityBackUrl,
      verificationStatus: guestDetails.verificationStatus || 'Pending'
    } : undefined;

    const newBooking: BookingRecord = {
      id: bookingId,
      guestId: user?.id || 'guest-anon',
      guestName,
      guestEmail: guestDetails?.email || user?.email || 'guest@example.com',
      guestPhone: guestDetails?.phoneNumber,
      roomId: room.id,
      roomName: room.name,
      checkIn,
      checkOut,
      nights,
      subtotal: gstCalc.baseAmount,
      gstAmount: gstCalc.gstAmount,
      totalAmount: gstCalc.totalAmount,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      specialRequests: specialRequests || 'Standard VIP arrival preparations.',
      createdAt: new Date().toISOString(),
      vipStatus: user?.vipStatus,
      guestsCount,
      adults: guestsCount,
      children: 0,
      currentOccupancy: guestsCount,
      corporateCompany: corporateDetails?.companyName,
      corporateGst: corporateDetails?.companyGst,
      guestDetails: verifiedGuestDetails
    };

    const newInvoice: InvoiceRecord = {
      id: `${settings.invoicePrefix}-${new Date().toISOString().slice(5, 7)}${newBooking.id.toUpperCase()}`,
      bookingId: newBooking.id,
      guestName: newBooking.guestName,
      guestEmail: newBooking.guestEmail,
      roomName: room.name,
      checkIn,
      checkOut,
      subtotal: gstCalc.baseAmount,
      gstRate: settings.defaultGstRate / 100,
      cgst: gstCalc.cgst,
      sgst: gstCalc.sgst,
      gstAmount: gstCalc.gstAmount,
      totalDue: gstCalc.totalAmount,
      status: 'Paid',
      issuedAt: new Date().toISOString(),
      items: [
        { description: `Room Stay: ${room.name} (${nights} Nights @ ₹${room.pricePerNight}/n)`, amount: gstCalc.baseAmount, category: 'Room Rate' }
      ],
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=INVOICE_${newBooking.id}_AMOUNT_${gstCalc.totalAmount}`
    };

    // Update calendar cells immediately
    for (let d = new Date(d1); d <= d2; d.setDate(d.getDate() + 1)) {
      const ds = d.toISOString().split('T')[0];
      updateCalendarStatus(room.id, ds, newBooking.vipStatus ? 'VIP Reservation' : (newBooking.status === 'Confirmed' ? 'Booked' : 'Reserved'), {
        bookingId: newBooking.id,
        guestName: newBooking.guestName,
        vipStatus: newBooking.vipStatus,
        paymentStatus: 'Paid'
      });
    }

    // Ensure guest exists in CRM
    const existingGuest = guests.find(g => g.email === newBooking.guestEmail);
    if (!existingGuest) {
      const newGuest: GuestProfile = {
        id: `guest-${Date.now()}`,
        name: newBooking.guestName,
        fullName: verifiedGuestDetails?.fullName,
        email: newBooking.guestEmail,
        phone: verifiedGuestDetails?.phoneNumber || '+91 98765 43210',
        photo: user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        idProofType: 'Passport',
        idProofNumber: 'ID-' + Math.floor(100000 + Math.random() * 900000),
        nationality: verifiedGuestDetails?.nationality || 'Indian / International',
        address: verifiedGuestDetails?.address || 'Nirvana Plaza Residency',
        previousVisits: 1,
        emergencyContact: 'Concierge Desk',
        vipStatus: Boolean(user?.vipStatus),
        blacklisted: false,
        isCorporate: Boolean(corporateDetails?.isCorporate),
        companyName: corporateDetails?.companyName,
        companyGst: corporateDetails?.companyGst,
        bookingId: newBooking.id,
        age: verifiedGuestDetails?.age,
        gender: verifiedGuestDetails?.gender,
        dateOfBirth: verifiedGuestDetails?.dateOfBirth,
        identityType: verifiedGuestDetails?.identityType,
        identityNumber: verifiedGuestDetails?.identityNumber,
        identityFrontUrl: verifiedGuestDetails?.identityFrontUrl,
        identityBackUrl: verifiedGuestDetails?.identityBackUrl,
        occupation: verifiedGuestDetails?.occupation,
        purposeOfVisit: verifiedGuestDetails?.purposeOfVisit,
        emergencyContactName: verifiedGuestDetails?.emergencyContactName,
        emergencyRelationship: verifiedGuestDetails?.emergencyRelationship,
        emergencyPhone: verifiedGuestDetails?.emergencyPhone,
        verificationStatus: verifiedGuestDetails?.verificationStatus || 'Pending',
        specialRequests: verifiedGuestDetails?.specialRequests
      };
      setGuests(prev => [newGuest, ...prev]);
      supabaseService.saveGuest(newGuest).catch(() => {});
    }

    setBookings(prev => [newBooking, ...prev]);
    setInvoices(prev => [newInvoice, ...prev]);

    // Store booking and generated invoice into database (Supabase + API)
    supabaseService.saveBooking(newBooking).catch(() => {});
    supabaseService.saveInvoice(newInvoice).catch(() => {});
    api.createBooking({ booking: newBooking, invoice: newInvoice }).catch(err => console.log('Database sync offline backup:', err));

    // Automatically download invoice format locally after generation
    setTimeout(() => {
      downloadInvoicePDFLocally(newInvoice, newBooking);
    }, 500);

    addAudit('Bookings', `New Booking Created #${newBooking.id} (${room.name})`, 'None', `${newBooking.status} - ₹${newBooking.totalAmount}`);

    return newBooking;
  };

  const handleCheckIn = (bookingId: string) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;
    const updatedBook: BookingRecord = { ...booking, status: 'Checked In' };
    setBookings(prev => prev.map(b => b.id === bookingId ? updatedBook : b));
    supabaseService.saveBooking(updatedBook).catch(() => {});
    
    // Sync calendar
    const start = new Date(booking.checkIn);
    const end = new Date(booking.checkOut);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const ds = d.toISOString().split('T')[0];
      updateCalendarStatus(booking.roomId, ds, booking.vipStatus ? 'VIP Reservation' : 'Booked', { bookingId: booking.id, guestName: booking.guestName, vipStatus: booking.vipStatus });
    }
    
    addAudit('Bookings', `Guest Checked In #${bookingId}`, booking.status, 'Checked In');
  };

  // Automated Housekeeping creation after check-out (Highest priority requirement)
  const handleCheckOut = (bookingId: string) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;
    const updatedBook: BookingRecord = { ...booking, status: 'Checked Out' };
    setBookings(prev => prev.map(b => b.id === bookingId ? updatedBook : b));
    supabaseService.saveBooking(updatedBook).catch(() => {});
    
    const todayStr = new Date().toISOString().split('T')[0];
    updateCalendarStatus(booking.roomId, todayStr, 'Cleaning', { notes: `Post-checkout cleaning for ${booking.guestName}` });

    // Auto-create Housekeeping Task
    const newTask: HousekeepingTask = {
      id: `HK-${Math.floor(1000 + Math.random() * 9000)}`,
      roomId: booking.roomId,
      roomName: booking.roomName,
      status: 'Cleaning',
      assignedTo: 'Maria L.',
      priority: 'High',
      remarks: `Automated post-stay deep cleaning triggered after checkout of ${booking.guestName}.`,
      timeStarted: new Date().toISOString()
    };
    setHousekeepingTasks(prev => [newTask, ...prev]);
    supabaseService.saveTask(newTask).catch(() => {});
    
    addAudit('Housekeeping', `Automated Housekeeping Task Created ${newTask.id}`, 'Checked In', 'Checked Out -> Cleaning');
  };

  const cancelBooking = (bookingId: string) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;
    const updatedBook: BookingRecord = { ...booking, status: 'Cancelled' };
    setBookings(prev => prev.map(b => b.id === bookingId ? updatedBook : b));
    supabaseService.saveBooking(updatedBook).catch(() => {});
    
    const start = new Date(booking.checkIn);
    const end = new Date(booking.checkOut);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const ds = d.toISOString().split('T')[0];
      updateCalendarStatus(booking.roomId, ds, 'Available', { bookingId: undefined, guestName: undefined });
    }
    
    addAudit('Bookings', `Booking Cancelled #${bookingId}`, booking.status, 'Cancelled');
  };

  const verifyGuestIdentity = (bookingId: string) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking?.guestDetails) return;
    const verifiedAt = new Date().toISOString();
    const verifiedBy = user?.name || 'Reception';
    const updatedDetails: GuestBookingDetails = {
      ...booking.guestDetails,
      verificationStatus: 'Verified',
      verifiedBy,
      verifiedAt
    };
    const updatedBooking = { ...booking, guestDetails: updatedDetails };
    setBookings(prev => prev.map(b => b.id === bookingId ? updatedBooking : b));
    supabaseService.saveBooking(updatedBooking).catch(() => {});

    const guest = guests.find(g => g.email === booking.guestEmail || g.bookingId === bookingId);
    if (guest) {
      const updatedGuest = { ...guest, verificationStatus: 'Verified' as const, verifiedBy, verifiedAt };
      setGuests(prev => prev.map(g => g.id === guest.id ? updatedGuest : g));
      supabaseService.saveGuest(updatedGuest).catch(() => {});
    }

    addAudit('Guests', `Identity Verified for Booking ${bookingId}`, booking.guestDetails.verificationStatus || 'Pending', 'Verified');
  };

  const addOrUpdateGuest = (guest: Partial<GuestProfile>) => {
    if (guest.id && guests.some(g => g.id === guest.id)) {
      setGuests(prev => prev.map(g => g.id === guest.id ? { ...g, ...guest } as GuestProfile : g));
      addAudit('Guests', `Guest Profile Updated (${guest.name})`, 'Previous Info', 'Updated Info');
    } else {
      const newG: GuestProfile = {
        id: `guest-${Date.now()}`,
        name: guest.name || 'New Guest',
        email: guest.email || 'guest@example.com',
        phone: guest.phone || '+1 000 000 0000',
        photo: guest.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        idProofType: guest.idProofType || 'Passport',
        idProofNumber: guest.idProofNumber || 'ID-0000',
        nationality: guest.nationality || 'International',
        address: guest.address || 'Paris, France',
        previousVisits: guest.previousVisits || 1,
        emergencyContact: guest.emergencyContact || 'None',
        vipStatus: Boolean(guest.vipStatus),
        blacklisted: Boolean(guest.blacklisted),
        isCorporate: Boolean(guest.isCorporate),
        companyName: guest.companyName,
        companyGst: guest.companyGst
      };
      setGuests(prev => [newG, ...prev]);
      addAudit('Guests', `New Guest Profile Added (${newG.name})`, 'None', 'Created');
    }
  };

  const updateHousekeepingTask = (taskId: string, status: HousekeepingTask['status'], remarks?: string, assignedTo?: string) => {
    const task = housekeepingTasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedTask: HousekeepingTask = {
      ...task,
      status,
      remarks: remarks !== undefined ? remarks : task.remarks,
      assignedTo: assignedTo || task.assignedTo,
      timeCompleted: status === 'Available' ? new Date().toISOString() : task.timeCompleted
    };
    setHousekeepingTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return updatedTask;
      }
      return t;
    }));
    supabaseService.saveTask(updatedTask).catch(() => {});

    if (status === 'Available') {
      const todayStr = new Date().toISOString().split('T')[0];
      updateCalendarStatus(task.roomId, todayStr, 'Available', { notes: 'Cleaned & Inspected' });
    } else if (status === 'Inspection') {
      const todayStr = new Date().toISOString().split('T')[0];
      updateCalendarStatus(task.roomId, todayStr, 'Cleaning', { notes: 'Pending Inspection' });
    }

    addAudit('Housekeeping', `Housekeeping Task ${taskId} updated to ${status}`, task.status, status);
  };

  // Room Service billing integration (Automatically append charge to invoice)
  const addRoomServiceOrder = (bookingId: string, items: RoomServiceOrder['items'], notes?: string) => {
    const booking = bookings.find(b => b.id === bookingId) || bookings[0];
    const totalAmount = items.reduce((acc, it) => acc + (it.price * it.quantity), 0);
    const newOrder: RoomServiceOrder = {
      id: `RSO-${Math.floor(1000 + Math.random() * 9000)}`,
      bookingId: booking.id,
      guestName: booking.guestName,
      roomName: booking.roomName,
      items,
      totalAmount,
      status: 'Delivered',
      createdAt: new Date().toISOString(),
      notes
    };

    setRoomServiceOrders(prev => [newOrder, ...prev]);

    // Add charges directly to invoice
    setInvoices(prev => prev.map(inv => {
      if (inv.bookingId === bookingId) {
        const newItems = [
          ...(inv.items || []),
          ...items.map(it => ({
            description: `Room Service (${it.category}): ${it.name} x${it.quantity}`,
            amount: it.price * it.quantity,
            category: 'Room Service'
          }))
        ];
        const newSubtotal = newItems.reduce((sum, item) => sum + item.amount, 0);
        const gstCalc = calculateGST(newSubtotal, inv.gstRate);
        const updatedInvoice = {
          ...inv,
          items: newItems,
          subtotal: gstCalc.baseAmount,
          cgst: gstCalc.cgst,
          sgst: gstCalc.sgst,
          gstAmount: gstCalc.gstAmount,
          totalDue: gstCalc.totalAmount
        };
        supabaseService.saveInvoice(updatedInvoice).catch(() => {});
        return updatedInvoice;
      }
      return inv;
    }));

    // Update booking totals
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        const newSub = b.subtotal + totalAmount;
        const calc = calculateGST(newSub, settings.defaultGstRate / 100);
        const updatedBooking = {
          ...b,
          subtotal: calc.baseAmount,
          gstAmount: calc.gstAmount,
          totalAmount: calc.totalAmount
        };
        supabaseService.saveBooking(updatedBooking).catch(() => {});
        return updatedBooking;
      }
      return b;
    }));

    addAudit('Room Service', `Room Service Order ${newOrder.id} placed (₹${totalAmount})`, 'None', `Added to Booking #${bookingId}`);
  };

  const addMaintenanceTicket = (ticket: Partial<MaintenanceTicket>) => {
    const rm = rooms.find(r => r.id === ticket.roomId) || rooms[0];
    const newT: MaintenanceTicket = {
      id: `MT-${Math.floor(400 + Math.random() * 600)}`,
      roomId: rm.id,
      roomName: rm.name,
      category: ticket.category || 'AC Repair',
      priority: ticket.priority || 'High',
      assignedStaff: ticket.assignedStaff || 'Jacques Moreau',
      expectedCompletion: ticket.expectedCompletion || new Date(Date.now() + 86400000).toISOString(),
      estimatedCost: Number(ticket.estimatedCost || 150),
      status: 'In Progress',
      remarks: ticket.remarks || 'Standard maintenance block.',
      photos: ticket.photos || []
    };
    setMaintenanceTickets(prev => [newT, ...prev]);
    supabaseService.saveTicket(newT).catch(() => {});
    
    const todayStr = new Date().toISOString().split('T')[0];
    updateCalendarStatus(rm.id, todayStr, 'Maintenance', { notes: `${newT.category} (${newT.assignedStaff})` });
  };

  const updateMaintenanceStatus = (ticketId: string, status: MaintenanceTicket['status'], remarks?: string) => {
    const t = maintenanceTickets.find(x => x.id === ticketId);
    if (!t) return;
    const updatedTicket: MaintenanceTicket = { ...t, status, remarks: remarks || t.remarks };
    setMaintenanceTickets(prev => prev.map(x => x.id === ticketId ? updatedTicket : x));
    supabaseService.saveTicket(updatedTicket).catch(() => {});
    if (status === 'Completed') {
      const todayStr = new Date().toISOString().split('T')[0];
      updateCalendarStatus(t.roomId, todayStr, 'Available', { notes: 'Maintenance completed' });
    }
    addAudit('Maintenance', `Ticket ${ticketId} status changed to ${status}`, t.status, status);
  };

  const updateStaffAttendance = (staffId: string, attendance: StaffMember['attendance'], shift?: StaffMember['shift']) => {
    const s = staffMembers.find(x => x.id === staffId);
    if (!s) return;
    setStaffMembers(prev => prev.map(x => x.id === staffId ? { ...x, attendance, shift: shift || x.shift } : x));
    addAudit('Settings', `Staff ${s.name} attendance updated`, s.attendance, attendance);
  };

  const resolveComplaint = (id: string) => {
    const c = complaints.find(x => x.id === id);
    if (!c) return;
    setComplaints(prev => prev.map(x => x.id === id ? { ...x, status: 'Resolved' } : x));
    addAudit('Settings', `Complaint ${id} resolved`, c.status, 'Resolved');
  };

  const updateSettings = (newSettings: Partial<typeof INITIAL_SETTINGS>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    addAudit('Settings', 'System Settings Updated', 'Old Config', 'New Config');
  };

  const triggerAutomationTest = (triggerName: string) => {
    const newLog: AutomationLog = {
      id: `log-test-${Date.now()}`,
      trigger: triggerName,
      action: 'Automated System Check & Multi-Channel Broadcast',
      channel: 'Push Notification',
      recipient: user?.name || 'Administrator',
      status: 'Success',
      timestamp: new Date().toISOString(),
      details: `Executed synthetic automation task: [${triggerName}] successfully via Firebase/Backend bridge.`
    };
    setAutomationLogs(prev => [newLog, ...prev]);
  };

  return (
    <HotelContext.Provider value={{
      activePage,
      setActivePage,
      selectedRecordId,
      setSelectedRecordId,
      selectedRecordType,
      setSelectedRecordType,
      rooms,
      bookings,
      invoices,
      automationLogs,
      reviews,
      user,
      login,
      loginCustomer,
      registerCustomer,
      loginAdmin,
      logout,
      createBooking,
      triggerAutomationTest,
      openDetail,
      searchQuery,
      setSearchQuery,
      filterRoomType,
      setFilterRoomType,
      calendarData,
      updateCalendarStatus,
      guests,
      addOrUpdateGuest,
      housekeepingTasks,
      updateHousekeepingTask,
      roomServiceOrders,
      addRoomServiceOrder,
      maintenanceTickets,
      addMaintenanceTicket,
      updateMaintenanceStatus,
      staffMembers,
      updateStaffAttendance,
      auditLogs,
      complaints,
      resolveComplaint,
      settings,
      updateSettings,
      handleCheckIn,
      handleCheckOut,
      cancelBooking,
      verifyGuestIdentity
    }}>
      {children}
    </HotelContext.Provider>
  );
};

export const useHotel = () => {
  const context = useContext(HotelContext);
  if (!context) throw new Error('useHotel must be used within a HotelProvider');
  return context;
};
