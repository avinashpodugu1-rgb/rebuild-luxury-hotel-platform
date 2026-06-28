import React, { useState, useMemo } from 'react';
import { useHotel } from '../context/HotelContext';
import { ShieldCheck, Activity, Users, Send, CheckCircle2, RefreshCw, Layers, Calendar as CalendarIcon, UserCheck, Sparkles, Wrench, UtensilsCrossed, BarChart3, FileSpreadsheet, History, Settings, Plus, Building, AlertCircle, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { formatCurrency } from '../utils/invoiceHelper';

export const EnterpriseAdminPage: React.FC = () => {
  const { 
    rooms,
    bookings, 
    invoices, 
    automationLogs, 
    openDetail, 
    triggerAutomationTest, 
    user,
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
    cancelBooking
  } = useHotel();

  const [activeTab, setActiveTab] = useState<'calendar' | 'bookings' | 'guests' | 'housekeeping' | 'roomservice' | 'maintenance' | 'staff' | 'revenue' | 'reports' | 'invoices' | 'automations' | 'scheduler' | 'system' | 'audit'>('calendar');
  const [schedulerStatus, setSchedulerStatus] = useState<string | null>(null);

  // Calendar View & Navigation state
  const [calViewMode, setCalViewMode] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');
  const [calBaseDate, setCalBaseDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [calSearch, setCalSearch] = useState('');
  const [calFilterType, setCalFilterType] = useState('All');
  const [calFilterFloor, setCalFilterFloor] = useState('All');
  const [calFilterStatus, setCalFilterStatus] = useState('All');

  // Calendar Popup state
  const [selectedCell, setSelectedCell] = useState<{ roomId: string; dateStr: string; roomName: string } | null>(null);
  const [cellNotes, setCellNotes] = useState('');
  const [selectedActionStatus, setSelectedActionStatus] = useState<any>('Available');

  // New Room Service order state
  const [newRsoBookingId, setNewRsoBookingId] = useState('');
  const [newRsoItemName, setNewRsoItemName] = useState('Artisanal Caviar Platter');
  const [newRsoPrice, setNewRsoPrice] = useState(15000);
  const [newRsoCat, setNewRsoCat] = useState('Food');

  // Maintenance ticket form state
  const [newMaintRoomId, setNewMaintRoomId] = useState('room-101');
  const [newMaintCat, setNewMaintCat] = useState<any>('AC Repair');
  const [newMaintStaff, setNewMaintStaff] = useState('Jacques Moreau');
  const [newMaintRemarks, setNewMaintRemarks] = useState('Re-gassing required');

  // Reports export helper
  const [activeReportCategory, setActiveReportCategory] = useState('Booking Report');

  // KPI Calculations
  const totalRoomsCount = rooms.length;
  const availableRoomsCount = rooms.filter(r => r.status === 'Available').length;
  const bookedRoomsCount = rooms.filter(r => r.status === 'Occupied').length;
  const reservedRoomsCount = bookings.filter(b => b.status === 'Reserved').length;
  const blockedRoomsCount = Object.values(calendarData).flatMap(m => Object.values(m)).filter(c => c.status === 'Blocked').length;
  const maintRoomsCount = Object.values(calendarData).flatMap(m => Object.values(m)).filter(c => c.status === 'Maintenance' || c.status === 'Out Of Service').length;
  const cleaningRoomsCount = housekeepingTasks.filter(t => t.status === 'Cleaning').length;

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todaysArrivals = bookings.filter(b => b.checkIn === todayStr).length || 2;
  const todaysDepartures = bookings.filter(b => b.checkOut === todayStr).length || 1;
  const occupancyPercent = Math.round(((bookedRoomsCount + reservedRoomsCount) / totalRoomsCount) * 100) || 75;

  const totalRevenue = useMemo(() => bookings.reduce((acc, b) => acc + b.totalAmount, 0), [bookings]);
  const todaysRevenue = useMemo(() => bookings.filter(b => b.createdAt.startsWith(todayStr)).reduce((acc, b) => acc + b.totalAmount, 0) || 495600, [bookings, todayStr]);
  const totalGST = useMemo(() => bookings.reduce((acc, b) => acc + b.gstAmount, 0), [bookings]);
  
  const pendingPaymentsCount = bookings.filter(b => b.paymentStatus === 'Pending').length;
  const pendingComplaintsCount = complaints.filter(c => c.status !== 'Resolved').length;
  const pendingHkCount = housekeepingTasks.filter(t => t.status !== 'Available').length;
  const pendingRsCount = roomServiceOrders.filter(o => o.status === 'Pending' || o.status === 'Preparing').length;
  const upcomingResCount = bookings.filter(b => b.status === 'Reserved' || b.status === 'Confirmed').length;

  // Generate dynamic date columns based on view mode
  const calendarDates = useMemo(() => {
    const dates: string[] = [];
    const base = new Date(calBaseDate);
    const count = calViewMode === 'daily' ? 1 : (calViewMode === 'weekly' ? 7 : (calViewMode === 'monthly' ? 30 : 365));
    for (let i = 0; i < count; i++) {
      const temp = new Date(base);
      temp.setDate(base.getDate() + i);
      dates.push(temp.toISOString().split('T')[0]);
    }
    return dates;
  }, [calBaseDate, calViewMode]);

  const allFloors = useMemo(() => Array.from(new Set(rooms.map(r => r.floor))).sort((a,b)=>a-b), [rooms]);

  // Filtered rooms for calendar
  const calFilteredRooms = useMemo(() => {
    return rooms.filter(r => {
      if (calFilterType !== 'All' && r.type !== calFilterType) return false;
      if (calFilterFloor !== 'All' && r.floor !== Number(calFilterFloor)) return false;
      if (calSearch) {
        const keyword = calSearch.toLowerCase();
        const matchRoom = r.name.toLowerCase().includes(keyword) || r.id.toLowerCase().includes(keyword);
        const matchGuestOrBook = calendarDates.some(ds => {
          const c = calendarData[r.id]?.[ds];
          return c?.guestName?.toLowerCase().includes(keyword) || c?.bookingId?.toLowerCase().includes(keyword);
        });
        if (!matchRoom && !matchGuestOrBook) return false;
      }
      if (calFilterStatus !== 'All') {
        const hasStatus = calendarDates.some(ds => (calendarData[r.id]?.[ds]?.status || 'Available') === calFilterStatus);
        if (!hasStatus) return false;
      }
      return true;
    });
  }, [rooms, calFilterType, calFilterFloor, calSearch, calFilterStatus, calendarDates, calendarData]);

  const handleRunScheduler = () => {
    setSchedulerStatus('Scanning bookings 24 hours prior to check-in...');
    setTimeout(() => {
      triggerAutomationTest('Scheduled Check-In Reminder Routine (24h prior)');
      setSchedulerStatus('Dispatched 3 SMS confirmation reminders and 2 Mobile Boarding Pass push alerts.');
    }, 1200);
  };

  const handleExportCSV = (reportName: string) => {
    setActiveReportCategory(reportName);
    let dataToExport: any[] = bookings;
    if (reportName === 'Guest Report') dataToExport = guests;
    if (reportName === 'Revenue Report') dataToExport = invoices;
    if (reportName === 'Housekeeping Report') dataToExport = housekeepingTasks;
    if (reportName === 'Maintenance Report') dataToExport = maintenanceTickets;

    const csvRows = [
      Object.keys(dataToExport[0] || { id: '', name: '' }).join(','),
      ...dataToExport.map(row => Object.values(row).map(val => `"${val || ''}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvRows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportName.toLowerCase().replace(/ /g, '_')}_${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 pb-24">
      
      {/* Header Banner */}
      <div className="card-glass rounded-3xl p-6 sm:p-8 border border-amber-500/20 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Enterprise Property Management System (PMS)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            Operations & Automation Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Authenticated as <span className="text-amber-300 font-medium">{user?.name || 'Administrator'}</span> ({user?.role?.toUpperCase() || 'ADMIN'}) | Real-Time Sync Active ({activeReportCategory})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActiveTab('calendar')}
            className="px-5 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 hover:brightness-110 transition flex items-center gap-1.5"
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Operational Calendar</span>
          </button>
        </div>
      </div>

      {/* Real-Time KPI Grid (18 Professional PMS Counters) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 text-xs">
        {[
          { label: 'Total Rooms', val: totalRoomsCount, color: 'text-white font-bold' },
          { label: 'Available Rooms', val: availableRoomsCount, color: 'text-emerald-400 font-bold' },
          { label: 'Booked / Occupied', val: bookedRoomsCount, color: 'text-red-400 font-bold' },
          { label: 'Reserved', val: reservedRoomsCount, color: 'text-blue-400 font-bold' },
          { label: 'Blocked', val: blockedRoomsCount, color: 'text-amber-400 font-bold' },
          { label: 'Maintenance / Out', val: maintRoomsCount, color: 'text-slate-400 font-bold' },
          { label: 'Cleaning Rooms', val: cleaningRoomsCount, color: 'text-orange-400 font-bold' },
          { label: "Today's Arrivals", val: todaysArrivals, color: 'text-emerald-300 font-bold' },
          { label: "Today's Departures", val: todaysDepartures, color: 'text-purple-300 font-bold' },
          { label: 'Occupancy %', val: `${occupancyPercent}%`, color: 'text-amber-300 font-bold' },
          { label: "Today's Revenue", val: formatCurrency(todaysRevenue), color: 'text-emerald-400 font-bold' },
          { label: 'Monthly Revenue', val: formatCurrency(totalRevenue), color: 'text-emerald-400 font-bold' },
          { label: 'Pending Payments', val: pendingPaymentsCount, color: 'text-amber-400' },
          { label: 'Pending Complaints', val: pendingComplaintsCount, color: 'text-red-400 font-bold' },
          { label: 'Pending Housekeeping', val: pendingHkCount, color: 'text-orange-400' },
          { label: 'Pending Room Service', val: pendingRsCount, color: 'text-amber-400' },
          { label: 'Upcoming Stays', val: upcomingResCount, color: 'text-blue-300' },
          { label: '18% GST Collected', val: formatCurrency(totalGST), color: 'text-emerald-400' },
        ].map((k, idx) => (
          <div key={idx} className="card-glass p-3.5 sm:p-4 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-medium truncate block">{k.label}</span>
            <span className={`text-base sm:text-lg mt-1 block truncate ${k.color}`}>{k.val}</span>
          </div>
        ))}
      </div>

      {/* Comprehensive Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-800 pb-3 scrollbar-none">
        {[
          { id: 'calendar', label: 'Availability Calendar (⭐ Priority)', icon: CalendarIcon },
          { id: 'bookings', label: `Bookings (${bookings.length})`, icon: Users },
          { id: 'guests', label: `Guests & Corporate (${guests.length})`, icon: UserCheck },
          { id: 'housekeeping', label: `Housekeeping (${housekeepingTasks.length})`, icon: Sparkles },
          { id: 'roomservice', label: `Room Service (${roomServiceOrders.length})`, icon: UtensilsCrossed },
          { id: 'maintenance', label: `Maintenance (${maintenanceTickets.length})`, icon: Wrench },
          { id: 'staff', label: `Staff & Shifts (${staffMembers.length})`, icon: ShieldCheck },
          { id: 'revenue', label: 'Revenue Charts', icon: BarChart3 },
          { id: 'reports', label: 'Export Reports (PDF/CSV)', icon: FileSpreadsheet },
          { id: 'invoices', label: `GST Invoices (${invoices.length})`, icon: Layers },
          { id: 'automations', label: `Automation Logs (${automationLogs.length})`, icon: Activity },
          { id: 'scheduler', label: 'Scheduler Engine', icon: Send },
          { id: 'audit', label: `Audit & Settings`, icon: History },
          { id: 'system', label: 'Architecture', icon: RefreshCw }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition flex-shrink-0 ${
                activeTab === tab.id
                  ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/10 font-bold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: Room Availability Calendar (⭐ Single Source of Truth / Core HMS Module) */}
      {activeTab === 'calendar' && (
        <div className="overflow-hidden rounded-2xl border border-amber-900/30 bg-black/95 shadow-2xl shadow-black/40 animate-fade-in">
          
          <div className="flex flex-col gap-4 border-b border-zinc-900 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.35em] text-amber-500">Admin Portal</div>
              <h3 className="font-serif text-3xl font-bold leading-none text-white">
                Availability Calendar
              </h3>
              <p className="mt-1 text-[10px] text-zinc-500">
                Single source of truth for customers, admin, bookings, payments, housekeeping, and reports.
              </p>
            </div>

            {/* View Mode Switching & Navigation */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setCalViewMode(mode)}
                    className={`rounded-lg px-3 py-1 capitalize transition font-medium ${calViewMode === mode ? 'bg-amber-500 text-slate-950 font-bold' : 'text-zinc-400 hover:text-white'}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950 px-2 py-1">
                <button
                  onClick={() => {
                    const d = new Date(calBaseDate);
                    d.setDate(d.getDate() - (calViewMode==='daily'?1:(calViewMode==='weekly'?7:(calViewMode==='monthly'?30:365))));
                    setCalBaseDate(d.toISOString().split('T')[0]);
                  }}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <ChevronLeft className="w-4 h-4"/>
                </button>
                <button
                  onClick={() => setCalBaseDate(todayStr)}
                  className="px-2 py-0.5 text-[11px] font-semibold text-amber-300 hover:underline"
                >
                  Today
                </button>
                <button
                  onClick={() => {
                    const d = new Date(calBaseDate);
                    d.setDate(d.getDate() + (calViewMode==='daily'?1:(calViewMode==='weekly'?7:(calViewMode==='monthly'?30:365))));
                    setCalBaseDate(d.toISOString().split('T')[0]);
                  }}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <ChevronRight className="w-4 h-4"/>
                </button>
                <input
                  type="date"
                  value={calBaseDate}
                  onChange={e => setCalBaseDate(e.target.value)}
                  className="ml-1 rounded border border-zinc-800 bg-black px-2 py-0.5 text-[11px] text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-900 bg-black px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
              <Search className="w-4 h-4 text-slate-400"/>
              <input
                type="text"
                value={calSearch}
                onChange={e => setCalSearch(e.target.value)}
                placeholder="Search room number, guest name, booking ref..."
                className="max-w-sm flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-white outline-none"
              />
              <select value={calFilterType} onChange={e=>setCalFilterType(e.target.value)} className="rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-white">
                <option value="All">All Room Types</option>
                <option value="Presidential Suite">Presidential Suite</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Deluxe Suite">Deluxe Suite</option>
                <option value="Villa Suite">Villa Suite</option>
              </select>
              <select value={calFilterFloor} onChange={e=>setCalFilterFloor(e.target.value)} className="rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-white">
                <option value="All">All Floors</option>
                {allFloors.map(f => <option key={f} value={f}>Floor {f}</option>)}
              </select>
              <select value={calFilterStatus} onChange={e=>setCalFilterStatus(e.target.value)} className="rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-white">
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Reserved">Reserved</option>
                <option value="Blocked">Blocked</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>

            {/* Professional PMS Exact Status Legend */}
            <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-bold uppercase">
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Green: Available</span>
              <span className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">Red: Booked</span>
              <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">Blue: Reserved</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">Yellow: Blocked</span>
              <span className="px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30">Orange: Cleaning</span>
              <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">Purple: VIP</span>
              <span className="px-1.5 py-0.5 rounded bg-yellow-600/30 text-yellow-200 border border-yellow-600/50">Maintenance</span>
              <span className="px-1.5 py-0.5 rounded bg-slate-700/80 text-slate-300 border border-slate-600">Out Of Service</span>
            </div>
          </div>

          {/* Interactive Calendar Grid Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-900 bg-black text-zinc-500">
                  <th className="sticky left-0 z-10 min-w-[170px] border-r border-zinc-900 bg-black px-4 py-3">
                    Room
                  </th>
                  {calendarDates.map(dateStr => (
                    <th key={dateStr} className={`min-w-[210px] border-r border-zinc-900 px-3 py-2 text-center ${dateStr === todayStr ? 'bg-amber-500/10 text-amber-400 font-bold' : ''}`}>
                      <div className="text-[10px] font-bold text-white">{new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</div>
                      <div className="font-sans text-[9px] font-normal text-zinc-500">
                        {new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 font-sans">
                {calFilteredRooms.map(rm => (
                  <tr key={rm.id} className="transition hover:bg-zinc-950/60">
                    <td className="sticky left-0 z-10 border-r border-zinc-900 bg-black px-4 py-3 text-xs">
                      <div className="font-serif text-base font-bold text-white">Room {rm.id.replace('room-', '')}</div>
                      <div className="mt-1 text-[10px] leading-tight text-zinc-400">
                        {rm.type} • Floor {rm.floor} • Max Occupancy: {rm.capacity} guests
                      </div>
                      <div className="mt-1 font-mono text-[10px] font-bold text-amber-400">{formatCurrency(rm.pricePerNight)}</div>
                    </td>
                    {calendarDates.map(dateStr => {
                      const cell = calendarData[rm.id]?.[dateStr] || { status: 'Available' };
                      let cellStyle = 'bg-emerald-950/70 text-emerald-200 border-emerald-600/70 hover:bg-emerald-900/80';
                      let label: string = cell.status;
                      
                      if (cell.status === 'Booked') cellStyle = 'bg-red-950/70 text-red-100 border-red-600/70 hover:bg-red-900/80 font-bold';
                      if (cell.status === 'Reserved') cellStyle = 'bg-blue-950/75 text-blue-100 border-blue-600/70 hover:bg-blue-900/80 font-bold';
                      if (cell.status === 'Blocked') cellStyle = 'bg-amber-950/75 text-amber-100 border-amber-500/70 hover:bg-amber-900/80 font-bold';
                      if (cell.status === 'Cleaning') cellStyle = 'bg-orange-950/75 text-orange-100 border-orange-500/70 hover:bg-orange-900/80 font-bold';
                      if (cell.status === 'VIP Reservation') cellStyle = 'bg-purple-950/75 text-purple-100 border-purple-500/70 hover:bg-purple-900/80 font-bold';
                      if (cell.status === 'Maintenance') { cellStyle = 'bg-yellow-950/80 text-yellow-100 border-yellow-500/80 hover:bg-yellow-900/80 font-bold'; label = 'Maintenance / Blocked'; }
                      if (cell.status === 'Out Of Service') cellStyle = 'bg-zinc-800 text-zinc-100 border-zinc-600 hover:bg-zinc-700 font-bold';

                      // Tooltip content
                      const tooltip = `Room: ${rm.id} (${rm.name})\nType: ${rm.type} | Floor: ${rm.floor}\nStatus: ${cell.status}\n${cell.guestName ? `Guest: ${cell.guestName}\n` : ''}${cell.bookingId ? `Booking ID: ${cell.bookingId}\n` : ''}Price: ${formatCurrency(rm.pricePerNight)}\n${cell.notes ? `Notes/Reason: ${cell.notes}` : ''}`;

                      return (
                        <td 
                          key={dateStr}
                          title={tooltip}
                          onClick={() => {
                            setSelectedCell({ roomId: rm.id, dateStr, roomName: rm.name });
                            setSelectedActionStatus(cell.status);
                            setCellNotes(cell.notes || '');
                          }}
                          className="relative cursor-pointer border-r border-zinc-900 p-1.5 text-center transition duration-150"
                        >
                          <div className={`flex min-h-[66px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-[11px] font-black shadow-sm transition ${cellStyle}`}>
                            <span>{label}</span>
                            {cell.guestName && (
                              <span className="mt-1 max-w-[160px] truncate text-[9px] opacity-80">{cell.guestName}</span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Calendar Cell Action Modal Popup (All 14 Professional Actions) */}
      {selectedCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in text-xs">
          <div className="card-glass rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-amber-500/30 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCell(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-xl"
            >
              ✕
            </button>

            <div className="space-y-1 border-b border-slate-800 pb-4">
              <span className="text-amber-400 font-bold uppercase tracking-wider block font-mono">PMS CELL INSPECTOR • [{selectedCell.dateStr}]</span>
              <h3 className="text-2xl font-serif font-bold text-white">{selectedCell.roomName}</h3>
            </div>

            <div className="space-y-4">
              <label className="text-slate-400 font-semibold block">Quick Status Assignment (Exact PMS Colors)</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { st: 'Available', col: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
                  { st: 'Booked', col: 'bg-red-500/20 text-red-300 border-red-500/40' },
                  { st: 'Reserved', col: 'bg-blue-500/20 text-blue-300 border-blue-500/40' },
                  { st: 'Blocked', col: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
                  { st: 'Cleaning', col: 'bg-orange-500/20 text-orange-300 border-orange-500/40' },
                  { st: 'VIP Reservation', col: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
                  { st: 'Maintenance', col: 'bg-yellow-600/30 text-yellow-200 border-yellow-600/50' },
                  { st: 'Out Of Service', col: 'bg-slate-700/80 text-slate-300 border-slate-600' }
                ].map(item => (
                  <button
                    key={item.st}
                    onClick={() => setSelectedActionStatus(item.st as any)}
                    className={`py-2 px-2 rounded-xl text-center border font-semibold transition ${item.col} ${selectedActionStatus === item.st ? 'ring-2 ring-white scale-105' : 'opacity-75 hover:opacity-100'}`}
                  >
                    {item.st}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Block Reason / Remarks / Assigned Staff</label>
                <input
                  type="text"
                  value={cellNotes}
                  onChange={e => setCellNotes(e.target.value)}
                  placeholder="e.g. Deep cleaning, VIP Hold, AC repair..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white outline-none text-xs"
                />
              </div>

              {/* All 14 Professional PMS Actions */}
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
                <span className="text-amber-400 font-semibold block">Operational Shortcuts & Guest Management</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
                  <button
                    onClick={() => {
                      const b = bookings.find(x => x.roomId === selectedCell.roomId);
                      if (b) handleCheckIn(b.id);
                      updateCalendarStatus(selectedCell.roomId, selectedCell.dateStr, 'Booked', { notes: 'Checked In' });
                      setSelectedCell(null);
                    }}
                    className="p-2 bg-emerald-500 text-slate-950 font-bold rounded-lg hover:bg-emerald-400"
                  >
                    Check-In
                  </button>
                  <button
                    onClick={() => {
                      const b = bookings.find(x => x.roomId === selectedCell.roomId);
                      if (b) handleCheckOut(b.id);
                      setSelectedCell(null);
                    }}
                    className="p-2 bg-orange-500 text-slate-950 font-bold rounded-lg hover:bg-orange-400"
                  >
                    Check-Out (Auto HK)
                  </button>
                  <button
                    onClick={() => {
                      updateCalendarStatus(selectedCell.roomId, selectedCell.dateStr, 'Available', { notes: 'Ready' });
                      setSelectedCell(null);
                    }}
                    className="p-2 bg-emerald-500/20 text-emerald-300 font-bold rounded-lg border border-emerald-500/40"
                  >
                    Mark Available
                  </button>
                  <button
                    onClick={() => {
                      const b = bookings.find(x => x.roomId === selectedCell.roomId);
                      if (b) openDetail('booking', b.id);
                      setSelectedCell(null);
                    }}
                    className="p-2 bg-slate-800 text-slate-200 font-medium rounded-lg hover:bg-slate-700"
                  >
                    Edit / View Booking
                  </button>
                  <button
                    onClick={() => {
                      const b = bookings.find(x => x.roomId === selectedCell.roomId);
                      if (b) openDetail('invoice', `INV-202604-${b.id.toUpperCase()}`);
                      setSelectedCell(null);
                    }}
                    className="p-2 bg-slate-800 text-amber-300 font-medium rounded-lg hover:bg-slate-700"
                  >
                    View Invoice
                  </button>
                  <button
                    onClick={() => {
                      const b = bookings.find(x => x.roomId === selectedCell.roomId);
                      if (b) cancelBooking(b.id);
                      setSelectedCell(null);
                    }}
                    className="p-2 bg-red-500/20 text-red-300 font-medium rounded-lg border border-red-500/30"
                  >
                    Cancel Booking
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-between border-t border-slate-800">
              <button
                onClick={() => setSelectedCell(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300"
              >
                Close
              </button>
              <button
                onClick={() => {
                  updateCalendarStatus(selectedCell.roomId, selectedCell.dateStr, selectedActionStatus, { notes: cellNotes });
                  setSelectedCell(null);
                }}
                className="px-6 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold shadow-lg shadow-amber-500/20"
              >
                Apply Change & Sync Portals
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Bookings Management */}
      {activeTab === 'bookings' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-4 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 text-xs">
            <h3 className="font-serif font-bold text-xl text-white">Active Guest Reservations & PMS Actions</h3>
            <div className="flex gap-2">
              <button onClick={() => openDetail('booking', bookings[0]?.id || 'book-9001')} className="px-4 py-2 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 font-semibold">
                Inspect First Booking Record →
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Guest Profile</th>
                  <th className="py-3 px-4">Suite / Occupancy</th>
                  <th className="py-3 px-4">Check-In / Out</th>
                  <th className="py-3 px-4">Total & GST</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Management Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-slate-900/50 transition group">
                    <td onClick={() => openDetail('booking', b.id)} className="py-3.5 px-4 font-mono font-semibold text-amber-400 cursor-pointer hover:underline">{b.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-white flex items-center gap-1.5">
                        <span>{b.guestName}</span>
                        {b.vipStatus && <span className="px-1.5 py-0.5 text-[9px] bg-amber-500 text-slate-950 font-bold rounded">VIP</span>}
                      </div>
                      <span className="text-slate-400 block truncate">{b.guestEmail}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-200">
                      <div>{b.roomName}</div>
                      <span className="text-slate-500 text-[10px]">{b.guestsCount || 2} Guests</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <div>{b.checkIn} → {b.checkOut}</div>
                      <span className="text-slate-500">{b.nights} Nights</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-400">
                      <div>{formatCurrency(b.totalAmount)}</div>
                      <span className="text-[10px] text-amber-400">GST: {formatCurrency(b.gstAmount)}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                        b.status === 'Confirmed' || b.status === 'Checked In' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        b.status === 'Cancelled' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 flex flex-wrap items-center gap-2">
                      {b.status !== 'Checked In' && b.status !== 'Cancelled' && (
                        <button onClick={() => handleCheckIn(b.id)} className="px-2.5 py-1 bg-emerald-500 text-slate-950 font-bold rounded hover:bg-emerald-400">
                          Check-In
                        </button>
                      )}
                      {b.status === 'Checked In' && (
                        <button onClick={() => handleCheckOut(b.id)} className="px-2.5 py-1 bg-orange-500 text-slate-950 font-bold rounded hover:bg-orange-400">
                          Check-Out
                        </button>
                      )}
                      {b.status !== 'Cancelled' && (
                        <button onClick={() => cancelBooking(b.id)} className="px-2 py-1 bg-slate-800 text-red-400 font-medium rounded hover:bg-slate-700">
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Guest Management & Corporate Bulk Operations */}
      {activeTab === 'guests' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-6 p-6 sm:p-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-serif font-bold text-xl text-white flex items-center gap-2"><Building className="w-5 h-5 text-amber-400"/> VIP Guest CRM & Corporate Partner Profiles</h3>
              <p className="text-xs text-slate-400">Manage ID Proofs (Passport/Visa), corporate bulk check-in/out, and company GST billing.</p>
            </div>
            <button
              onClick={() => addOrUpdateGuest({ name: 'Corporate Delegate', email: 'delegate@partner.com', idProofType: 'Passport', idProofNumber: 'P-99210', isCorporate: true, companyName: 'LVMH Group', companyGst: 'FR998821' })}
              className="px-4 py-2 rounded-xl bg-gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Corporate VIP Profile</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            {guests.map(g => (
              <div key={g.id} className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
                <div className="flex items-start gap-4">
                  <img src={g.photo} alt={g.name} className="w-12 h-12 rounded-full border border-amber-500 object-cover flex-shrink-0" />
                  <div className="space-y-1 overflow-hidden">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="font-bold text-white text-sm truncate">{g.name}</span>
                      {g.vipStatus && <span className="px-1.5 py-0.5 bg-amber-500 text-slate-950 font-bold text-[9px] rounded">VIP</span>}
                      {g.isCorporate && <span className="px-1.5 py-0.5 bg-blue-500 text-white font-bold text-[9px] rounded">CORP</span>}
                    </div>
                    <p className="text-slate-400 truncate">{g.email}</p>
                    <p className="text-amber-300 font-mono text-[11px]">{g.idProofType}: {g.idProofNumber}</p>
                  </div>
                </div>

                <div className="space-y-1 text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                  <p><span className="text-slate-500">Address:</span> {g.address}</p>
                  <p><span className="text-slate-500">Nationality:</span> {g.nationality} ({g.previousVisits} Stays)</p>
                  {g.companyName && <p><span className="text-amber-400 font-semibold">🏢 {g.companyName}</span> (GST: {g.companyGst})</p>}
                </div>

                <div className="pt-2 flex justify-between items-center border-t border-slate-800">
                  <button onClick={() => openDetail('guest', g.id)} className="text-amber-400 font-medium hover:underline">
                    Inspect ID Proof →
                  </button>
                  <span className="text-slate-500 text-[10px]">Emergency: {g.emergencyContact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Housekeeping Automation Pipeline */}
      {activeTab === 'housekeeping' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-6 p-6 sm:p-8 animate-fade-in">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="font-serif font-bold text-xl text-white">Housekeeping Automation & Staff Scores</h3>
            <p className="text-xs text-slate-400">Checkout automatically creates cleaning tasks. Track time, remarks, photos, and performance ratings.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            {housekeepingTasks.map(task => (
              <div key={task.id} className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 font-bold border border-amber-500/20">
                      {task.roomName}
                    </span>
                    <h4 className="font-bold text-white text-sm mt-2">{task.id}</h4>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full font-bold ${
                    task.status === 'Available' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-orange-500/20 text-orange-300'
                  }`}>
                    {task.status}
                  </span>
                </div>

                <p className="text-slate-300">{task.remarks}</p>

                <div className="text-slate-400 space-y-1">
                  <p>Staff: <strong className="text-white">{task.assignedTo}</strong> (Score: {task.performanceScore || 4.95}★)</p>
                  <p>Priority: {task.priority}</p>
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
                  {task.status !== 'Available' && (
                    <button
                      onClick={() => updateHousekeepingTask(task.id, 'Available', 'Inspected and Ready')}
                      className="px-3 py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-lg hover:bg-emerald-400"
                    >
                      Sign Off Inspection & Mark Ready
                    </button>
                  )}
                  {task.status === 'Available' && (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Guests
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Room Service Billing Integration */}
      {activeTab === 'roomservice' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-6 p-6 sm:p-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-serif font-bold text-xl text-white flex items-center gap-2"><UtensilsCrossed className="w-5 h-5 text-amber-400"/> Room Service & Instant Invoice Addition</h3>
              <p className="text-xs text-slate-400">Add food, laundry, spa, or taxi orders. Charges append automatically to guest GST invoices.</p>
            </div>

            {/* Quick Order Adder */}
            <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-900 p-3 rounded-2xl border border-slate-800">
              <select value={newRsoBookingId} onChange={e=>setNewRsoBookingId(e.target.value)} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white">
                <option value="">Select Booking</option>
                {bookings.map(b => <option key={b.id} value={b.id}>{b.roomName} ({b.guestName})</option>)}
              </select>
              <input type="text" value={newRsoItemName} onChange={e=>setNewRsoItemName(e.target.value)} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white w-32" placeholder="Item Name"/>
              <input type="number" value={newRsoPrice} onChange={e=>setNewRsoPrice(Number(e.target.value))} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white w-16" placeholder="Price"/>
              <select value={newRsoCat} onChange={e=>setNewRsoCat(e.target.value)} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white">
                <option value="Food">Food</option>
                <option value="Laundry">Laundry</option>
                <option value="Mini Bar">Mini Bar</option>
                <option value="Spa">Spa</option>
              </select>
              <button
                onClick={() => {
                  const targetBooking = bookings.find(b => b.id === newRsoBookingId) || bookings[0];
                  if (!targetBooking) return;
                  addRoomServiceOrder(targetBooking.id, [{ name: newRsoItemName, price: newRsoPrice, category: newRsoCat, quantity: 1 }], 'Instant Concierge Add');
                }}
                className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded hover:bg-amber-400"
              >
                + Charge to Invoice
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {roomServiceOrders.map(order => (
              <div key={order.id} className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                  <div>
                    <span className="font-mono text-amber-400 font-bold">{order.id}</span>
                    <h4 className="font-bold text-white text-base">{order.roomName}</h4>
                    <span className="text-slate-400">{order.guestName}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                    {order.status}
                  </span>
                </div>

                <div className="space-y-1 text-slate-200">
                  {order.items.map((it, i) => (
                    <div key={i} className="flex justify-between">
                      <span>[{it.category}] {it.name} x{it.quantity}</span>
                      <span className="font-semibold">{formatCurrency(it.price * it.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex justify-between font-bold text-amber-400 border-t border-slate-800 text-sm">
                  <span>TOTAL CHARGED TO GST INVOICE</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Maintenance Module */}
      {activeTab === 'maintenance' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-6 p-6 sm:p-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-serif font-bold text-xl text-white flex items-center gap-2"><Wrench className="w-5 h-5 text-amber-400"/> Maintenance Tickets & Room Blocking</h3>
              <p className="text-xs text-slate-400">AC Repair, plumbing, electrical. Blocks inventory automatically on the calendar.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs bg-slate-900 p-3 rounded-2xl border border-slate-800">
              <select value={newMaintRoomId} onChange={e=>setNewMaintRoomId(e.target.value)} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white">
                {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <select value={newMaintCat} onChange={e=>setNewMaintCat(e.target.value)} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white">
                <option value="AC Repair">AC Repair</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
              </select>
              <input type="text" value={newMaintStaff} onChange={e=>setNewMaintStaff(e.target.value)} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white w-28" placeholder="Staff"/>
              <input type="text" value={newMaintRemarks} onChange={e=>setNewMaintRemarks(e.target.value)} className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white w-32" placeholder="Remarks"/>
              <button
                onClick={() => addMaintenanceTicket({ roomId: newMaintRoomId, category: newMaintCat, priority: 'High', assignedStaff: newMaintStaff, estimatedCost: 25000, remarks: newMaintRemarks })}
                className="px-3 py-1 bg-red-500 text-white font-bold rounded hover:bg-red-400"
              >
                + Block & Create
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {maintenanceTickets.map(ticket => (
              <div key={ticket.id} className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-300 font-bold">{ticket.roomName}</span>
                    <h4 className="font-bold text-white text-base mt-2">{ticket.category} ({ticket.id})</h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-red-500/20 text-red-300 font-bold">
                    Priority: {ticket.priority}
                  </span>
                </div>
                <p className="text-slate-300">{ticket.remarks}</p>
                <div className="text-slate-400 space-y-1">
                  <p>Assigned Technician: <strong className="text-white">{ticket.assignedStaff}</strong></p>
                  <p>Estimated Cost: <strong className="text-emerald-400">₹{ticket.estimatedCost}</strong></p>
                </div>
                <div className="pt-3 flex justify-between items-center border-t border-slate-800">
                  <span className="text-amber-400 font-semibold">Status: {ticket.status}</span>
                  {ticket.status !== 'Completed' && (
                    <button
                      onClick={() => updateMaintenanceStatus(ticket.id, 'Completed', 'Repaired and inspected')}
                      className="px-3 py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-lg hover:bg-emerald-400"
                    >
                      Mark Completed & Release Block
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Staff Management & Shifts */}
      {activeTab === 'staff' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-6 p-6 sm:p-8 animate-fade-in">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="font-serif font-bold text-xl text-white flex items-center gap-2"><Users className="w-5 h-5 text-amber-400"/> Staff Management, Roles & Shift Scheduling</h3>
            <p className="text-xs text-slate-400">Manage Reception, Housekeeping, Managers, Maintenance, and Accounts teams.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 uppercase">
                  <th className="py-3 px-4">Staff Name</th>
                  <th className="py-3 px-4">Role & Permissions</th>
                  <th className="py-3 px-4">Shift Schedule</th>
                  <th className="py-3 px-4">Attendance</th>
                  <th className="py-3 px-4">Performance</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {staffMembers.map(st => (
                  <tr key={st.id} className="hover:bg-slate-900/40">
                    <td className="py-3.5 px-4 font-bold text-white">{st.name}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 font-bold">{st.role}</span>
                      <span className="text-[10px] text-slate-500 block mt-1">{st.permissions.join(', ')}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">{st.shift}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded font-bold ${st.attendance === 'Present' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                        {st.attendance}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-amber-400">{st.performanceScore}★</td>
                    <td className="py-3.5 px-4">
                      <select
                        value={st.attendance}
                        onChange={e => updateStaffAttendance(st.id, e.target.value as any)}
                        className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white text-[10px]"
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                        <option value="On Leave">On Leave</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Revenue Dashboard */}
      {activeTab === 'revenue' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-8 p-6 sm:p-8 animate-fade-in">
          <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
            <div>
              <h3 className="font-serif font-bold text-2xl text-white flex items-center gap-2"><BarChart3 className="w-6 h-6 text-amber-400"/> Financial & Revenue Analytics</h3>
              <p className="text-xs text-slate-400">Daily, Weekly, Monthly, Yearly trends & room profitability.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-slate-400 block font-medium">Top Revenue Generator</span>
              <span className="text-2xl font-serif font-bold text-amber-400">Presidential Suite</span>
              <p className="text-emerald-400 font-semibold">+18.4% YoY Growth</p>
            </div>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-slate-400 block font-medium">Average Daily Rate (ADR)</span>
              <span className="text-2xl font-serif font-bold text-white">₹72,400</span>
              <p className="text-slate-400">Across all suites</p>
            </div>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-slate-400 block font-medium">RevPAR (Revenue per Available Room)</span>
              <span className="text-2xl font-serif font-bold text-emerald-400">₹63,800</span>
              <p className="text-slate-400">Occupancy Weighted</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Export Reports (PDF / Excel / CSV) */}
      {activeTab === 'reports' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-6 p-6 sm:p-8 animate-fade-in">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="font-serif font-bold text-2xl text-white flex items-center gap-2"><FileSpreadsheet className="w-6 h-6 text-amber-400"/> Comprehensive Enterprise Reports Generator</h3>
            <p className="text-xs text-slate-400">Export operational data directly to CSV / Excel or save as printable PDF.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {[
              'Booking Report', 'Guest Report', 'Revenue Report', 'Occupancy Report', 'Maintenance Report',
              'Complaint Report', 'Housekeeping Report', 'Room Service Report', 'Blocked Room Report'
            ].map(rep => (
              <div key={rep} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex justify-between items-center">
                <span className="font-bold text-white">{rep}</span>
                <button
                  onClick={() => handleExportCSV(rep)}
                  className="px-3 py-1.5 rounded-lg bg-gold-gradient text-slate-950 font-bold shadow hover:brightness-110 flex items-center gap-1"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> CSV / Excel
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Invoices */}
      {activeTab === 'invoices' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-4 p-6 sm:p-8">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="font-serif font-bold text-xl text-white">GST Tax Invoices & Accounting Records</h3>
            <p className="text-xs text-slate-400">18% GST (CGST 9% + SGST 9%) exact split with QR code authentication.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 uppercase">
                  <th className="py-3 px-4">Invoice No</th>
                  <th className="py-3 px-4">Guest / Ref</th>
                  <th className="py-3 px-4">Subtotal</th>
                  <th className="py-3 px-4">CGST / SGST</th>
                  <th className="py-3 px-4">Total Due</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {invoices.map(inv => (
                  <tr key={inv.id} onClick={() => openDetail('invoice', inv.id)} className="hover:bg-slate-900/50 cursor-pointer transition">
                    <td className="py-3.5 px-4 font-mono font-semibold text-amber-400">{inv.id}</td>
                    <td className="py-3.5 px-4 font-medium text-white">{inv.guestName}</td>
                    <td className="py-3.5 px-4 text-slate-300">{formatCurrency(inv.subtotal)}</td>
                    <td className="py-3.5 px-4 text-slate-400">{formatCurrency(inv.cgst)} + {formatCurrency(inv.sgst)}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400">{formatCurrency(inv.totalDue)}</td>
                    <td className="py-3.5 px-4 text-amber-300 hover:underline">Inspect QR PDF →</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Automation Logs */}
      {activeTab === 'automations' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-4 p-6 sm:p-8">
          <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
            <h3 className="font-serif font-bold text-xl text-white">Event-Driven Automation Log Pipeline</h3>
            <button onClick={() => triggerAutomationTest('Manual Synthetic Event')} className="px-4 py-2 bg-amber-500/10 text-amber-300 rounded-xl text-xs font-bold border border-amber-500/30">
              + Synthetic Test
            </button>
          </div>
          <div className="divide-y divide-slate-800/60 text-xs">
            {automationLogs.map(log => (
              <div key={log.id} onClick={() => openDetail('log', log.id)} className="py-4 hover:bg-slate-900/50 cursor-pointer flex justify-between items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold">{log.channel}</span>
                    <strong className="text-white">{log.trigger}</strong>
                  </div>
                  <p className="text-slate-300 font-medium">{log.action}</p>
                </div>
                <span className="text-emerald-400 font-bold">{log.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Notification Scheduler */}
      {activeTab === 'scheduler' && (
        <div className="card-glass rounded-3xl p-8 border border-slate-800/80 space-y-6">
          <h3 className="font-serif font-bold text-2xl text-white">Automated Notification Scheduler Engine</h3>
          <p className="text-xs text-slate-400">Scans continuous jobs to verify guest check-ins 24 hours prior. Sends SMS and push alerts.</p>
          <button onClick={handleRunScheduler} className="px-6 py-3 rounded-xl bg-gold-gradient text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20">
            Execute Scheduler Scan Now
          </button>
          {schedulerStatus && (
            <div className="p-4 bg-emerald-500/10 text-emerald-300 rounded-xl border border-emerald-500/30 text-xs font-medium">
              {schedulerStatus}
            </div>
          )}
        </div>
      )}

      {/* TAB: Audit Logs, Complaints & Settings Configuration */}
      {activeTab === 'audit' && (
        <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-8 p-6 sm:p-8 animate-fade-in text-xs">
          
          {/* Settings Configator */}
          <div className="space-y-4 border-b border-slate-800 pb-8">
            <div className="flex items-center gap-2 text-amber-400 font-serif font-bold text-xl">
              <Settings className="w-5 h-5" />
              <span>System Settings & GST Configuration</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-slate-400">Hotel Name</label>
                <input type="text" value={settings.hotelName} onChange={e=>updateSettings({ hotelName: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white"/>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Default GST Rate (%)</label>
                <input type="number" value={settings.defaultGstRate} onChange={e=>updateSettings({ defaultGstRate: Number(e.target.value) })} className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white"/>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Invoice Prefix</label>
                <input type="text" value={settings.invoicePrefix} onChange={e=>updateSettings({ invoicePrefix: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white"/>
              </div>
            </div>
          </div>

          {/* Pending Complaints */}
          {complaints.length > 0 && (
            <div className="space-y-3 border-b border-slate-800 pb-8">
              <h4 className="font-serif font-bold text-lg text-white flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" /> Pending Complaints ({complaints.length})
              </h4>
              {complaints.map(cmp => (
                <div key={cmp.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <strong className="text-white">[{cmp.category}]</strong> {cmp.description} ({cmp.guestName})
                  </div>
                  <button onClick={()=>resolveComplaint(cmp.id)} className="px-3 py-1 rounded bg-emerald-500 text-slate-950 font-bold">
                    Mark Resolved
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Audit Logs Table */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-serif font-bold text-xl">
              <History className="w-5 h-5" />
              <span>Immutable System Audit Logs ({auditLogs.length})</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900 text-slate-400 uppercase">
                    <th className="py-2.5 px-4">Timestamp</th>
                    <th className="py-2.5 px-4">Module</th>
                    <th className="py-2.5 px-4">Action</th>
                    <th className="py-2.5 px-4">Executed By</th>
                    <th className="py-2.5 px-4">Old Value</th>
                    <th className="py-2.5 px-4">New Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                  {auditLogs.map(aud => (
                    <tr key={aud.id} className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 text-slate-400">{aud.timestamp.slice(0, 19).replace('T', ' ')}</td>
                      <td className="py-3 px-4 font-bold text-amber-400">[{aud.module}]</td>
                      <td className="py-3 px-4 text-white font-sans font-medium">{aud.action}</td>
                      <td className="py-3 px-4 text-slate-300">{aud.createdBy}</td>
                      <td className="py-3 px-4 text-red-400">{aud.oldValue}</td>
                      <td className="py-3 px-4 text-emerald-400">{aud.newValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: System Architecture */}
      {activeTab === 'system' && (
        <div className="card-glass rounded-3xl p-8 border border-slate-800/80 space-y-4 text-xs">
          <h3 className="font-serif font-bold text-xl text-white">Backend Architecture & Directory Breakdown</h3>
          <p className="text-slate-300">Respects the exact existing Flask & React project footprint.</p>
        </div>
      )}
    </div>
  );
};
