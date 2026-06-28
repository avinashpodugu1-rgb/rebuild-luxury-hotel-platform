import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { 
  BookingRecord, 
  InvoiceRecord, 
  GuestProfile, 
  HousekeepingTask, 
  MaintenanceTicket, 
  AuditLog,
  INITIAL_BOOKINGS,
  INITIAL_INVOICES,
  INITIAL_GUESTS,
  INITIAL_HOUSEKEEPING,
  INITIAL_MAINTENANCE,
  INITIAL_AUDIT_LOGS
} from '../data/operationsData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const STORAGE_KEY = 'snp_supabase_db_mirror_v1';

// Helper to load mirror storage
function getStorageMirror() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Storage mirror load failed:', e);
  }
  return {
    bookings: INITIAL_BOOKINGS,
    invoices: INITIAL_INVOICES,
    guests: INITIAL_GUESTS,
    housekeepingTasks: INITIAL_HOUSEKEEPING,
    maintenanceTickets: INITIAL_MAINTENANCE,
    auditLogs: INITIAL_AUDIT_LOGS,
    calendarOverrides: {}
  };
}

// Helper to save mirror storage
function updateStorageMirror(updater: (mirror: any) => any) {
  try {
    const current = getStorageMirror();
    const updated = updater(current);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Storage mirror save failed:', e);
    return null;
  }
}

export const supabaseService = {
  async loadDatabase() {
    const mirror = getStorageMirror();
    if (!supabase) {
      console.log('📦 Supabase running with persistent localStorage database mirror.');
      return mirror;
    }

    try {
      const [bRes, iRes, gRes, hRes, mRes, aRes, cRes] = await Promise.all([
        supabase.from('bookings').select('*').order('createdAt', { ascending: false }),
        supabase.from('invoices').select('*').order('issuedAt', { ascending: false }),
        supabase.from('guests').select('*'),
        supabase.from('housekeeping_tasks').select('*'),
        supabase.from('maintenance_tickets').select('*'),
        supabase.from('audit_logs').select('*').order('timestamp', { ascending: false }),
        supabase.from('calendar_data').select('*')
      ]);

      const calendarOverrides = (cRes.data || []).reduce((acc: any, row: any) => {
        const roomId = row.roomId || row.room_id;
        const dateStr = row.dateStr || row.date_str;
        if (!roomId || !dateStr) return acc;
        acc[roomId] = {
          ...(acc[roomId] || {}),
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
        };
        return acc;
      }, mirror.calendarOverrides || {});

      return {
        bookings: bRes.data?.length ? bRes.data : mirror.bookings,
        invoices: iRes.data?.length ? iRes.data : mirror.invoices,
        guests: gRes.data?.length ? gRes.data : mirror.guests,
        housekeepingTasks: hRes.data?.length ? hRes.data : mirror.housekeepingTasks,
        maintenanceTickets: mRes.data?.length ? mRes.data : mirror.maintenanceTickets,
        auditLogs: aRes.data?.length ? aRes.data : mirror.auditLogs,
        calendarOverrides
      };
    } catch (err) {
      console.warn('Supabase fetch failed, loading persistent client database mirror:', err);
      return mirror;
    }
  },

  async saveBooking(booking: BookingRecord) {
    updateStorageMirror(mirror => ({
      ...mirror,
      bookings: [booking, ...mirror.bookings.filter((b: any) => b.id !== booking.id)]
    }));

    if (supabase) {
      const { error } = await supabase.from('bookings').upsert(booking);
      if (error) console.warn('Supabase booking upsert error:', error.message);
    }
    console.log('✅ Booking record saved to Supabase / Persistent DB:', booking.id);
  },

  async saveInvoice(invoice: InvoiceRecord) {
    updateStorageMirror(mirror => ({
      ...mirror,
      invoices: [invoice, ...mirror.invoices.filter((inv: any) => inv.id !== invoice.id)]
    }));

    if (supabase) {
      const { error } = await supabase.from('invoices').upsert(invoice);
      if (error) console.warn('Supabase invoice upsert error:', error.message);
    }
    console.log('✅ GST Invoice saved to Supabase / Persistent DB:', invoice.id);
  },

  async saveGuest(guest: GuestProfile) {
    updateStorageMirror(mirror => ({
      ...mirror,
      guests: [guest, ...mirror.guests.filter((g: any) => g.id !== guest.id && g.email !== guest.email)]
    }));

    if (supabase) {
      const { error } = await supabase.from('guests').upsert(guest);
      if (error) console.warn('Supabase guest upsert error:', error.message);
    }
  },

  async uploadIdentityDocument(file: File, bookingId: string, side: 'front' | 'back') {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `identity-documents/${bookingId}/${side}-${Date.now()}-${safeName}`;

    if (!supabase) {
      return URL.createObjectURL(file);
    }

    const { error } = await supabase.storage.from('guest-documents').upload(path, file, {
      cacheControl: '3600',
      upsert: true
    });
    if (error) {
      console.warn('Supabase ID upload error:', error.message);
      return '';
    }

    const { data } = supabase.storage.from('guest-documents').getPublicUrl(path);
    return data.publicUrl;
  },

  async saveTask(task: HousekeepingTask) {
    updateStorageMirror(mirror => ({
      ...mirror,
      housekeepingTasks: [task, ...mirror.housekeepingTasks.filter((t: any) => t.id !== task.id)]
    }));

    if (supabase) {
      const { error } = await supabase.from('housekeeping_tasks').upsert(task);
      if (error) console.warn('Supabase task upsert error:', error.message);
    }
  },

  async saveTicket(ticket: MaintenanceTicket) {
    updateStorageMirror(mirror => ({
      ...mirror,
      maintenanceTickets: [ticket, ...mirror.maintenanceTickets.filter((m: any) => m.id !== ticket.id)]
    }));

    if (supabase) {
      const { error } = await supabase.from('maintenance_tickets').upsert(ticket);
      if (error) console.warn('Supabase ticket upsert error:', error.message);
    }
  },

  async saveCalendarCell(roomId: string, dateStr: string, cell: any) {
    updateStorageMirror(mirror => ({
      ...mirror,
      calendarOverrides: {
        ...(mirror.calendarOverrides || {}),
        [roomId]: {
          ...(mirror.calendarOverrides?.[roomId] || {}),
          [dateStr]: cell
        }
      }
    }));

    if (supabase) {
      const { error } = await supabase.from('calendar_data').upsert({ id: `${roomId}_${dateStr}`, roomId, dateStr, ...cell });
      if (error) console.warn('Supabase calendar cell upsert error:', error.message);
    }
  },

  async saveAuditLog(log: AuditLog) {
    updateStorageMirror(mirror => ({
      ...mirror,
      auditLogs: [log, ...mirror.auditLogs]
    }));

    if (supabase) {
      const { error } = await supabase.from('audit_logs').insert(log);
      if (error) console.warn('Supabase audit log insert error:', error.message);
    }
  },

  subscribeToHotelRealtime(onChange: (payload: { table: string; eventType: string; new: any; old: any }) => void) {
    if (!supabase) return () => undefined;

    const tables = [
      'bookings',
      'invoices',
      'guests',
      'calendar_data',
      'housekeeping_tasks',
      'maintenance_tickets',
      'audit_logs'
    ];

    const channel = supabase.channel('sri-nirvana-plaza-pms-realtime');
    tables.forEach(table => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, (payload: any) => {
        onChange({ table, eventType: payload.eventType, new: payload.new, old: payload.old });
      });
    });

    channel.subscribe(status => {
      if (status === 'SUBSCRIBED') {
        console.log('✅ Supabase Realtime subscribed for Hotel PMS operations');
      }
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }
};
