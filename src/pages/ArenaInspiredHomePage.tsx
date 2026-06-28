import React, { useState, useMemo } from 'react';
import { useHotel } from '../context/HotelContext';
import { Room } from '../data/hotelData';
import { GuestBookingDetails } from '../data/operationsData';
import { Sparkles, Calendar, Users, ShieldCheck, Star, ArrowRight, CheckCircle2, Search, SlidersHorizontal, AlertTriangle, RotateCcw, Building, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { InvoiceSummaryBadge, formatCurrency } from '../utils/invoiceHelper';

export const ArenaInspiredHomePage: React.FC = () => {
  const { rooms, bookings, reviews, createBooking, openDetail, filterRoomType, setFilterRoomType, user, cancelBooking, calendarData, updateCalendarStatus } = useHotel();
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState('2026-06-29');
  const [checkOut, setCheckOut] = useState('2026-06-30');
  const [specialRequests, setSpecialRequests] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingStep, setBookingStep] = useState<'details' | 'occupancy' | 'guest' | 'payment' | 'confirmed'>('details');
  const [activePortalView, setActivePortalView] = useState<'explore' | 'dashboard'>('explore');
  const [guestFormError, setGuestFormError] = useState('');
  const [identityFrontFile, setIdentityFrontFile] = useState<File | null>(null);
  const [identityBackFile, setIdentityBackFile] = useState<File | null>(null);
  const [guestDetails, setGuestDetails] = useState<GuestBookingDetails>({
    fullName: user?.name || '',
    age: 18,
    gender: 'Male',
    dateOfBirth: '',
    phoneNumber: '',
    email: user?.email || '',
    nationality: 'Indian',
    address: '',
    identityType: 'Aadhaar Card',
    identityNumber: '',
    occupation: '',
    companyName: '',
    purposeOfVisit: 'Tourism',
    emergencyContactName: '',
    emergencyRelationship: '',
    emergencyPhone: '',
    specialRequests: '',
    verificationStatus: 'Pending'
  });

  // Carousel State
  const [carouselIdx, setCarouselIdx] = useState(0);

  // Corporate booking toggle
  const [isCorporate, setIsCorporate] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [companyGst, setCompanyGst] = useState('');

  // Smart Search & Filter State
  const [searchKeyword, setSearchKeyword] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(120000);
  const [selectedFloor, setSelectedFloor] = useState<string>('All');
  const [selectedAmenity, setSelectedAmenity] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'lowest' | 'highest' | 'popular' | 'rating'>('popular');

  const roomCategories = ['All', 'Presidential Suite', 'Penthouse', 'Deluxe Suite', 'Villa Suite'];
  const allAmenities = useMemo(() => Array.from(new Set(rooms.flatMap(r => r.amenities))), [rooms]);
  const allFloors = useMemo(() => Array.from(new Set(rooms.map(r => r.floor))).sort((a,b)=>a-b), [rooms]);

  // Real-time Availability calculation helper (Genuinely available rooms only)
  const isRoomAvailableForDates = (roomId: string) => {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    for (let d = new Date(d1); d <= d2; d.setDate(d.getDate() + 1)) {
      const ds = d.toISOString().split('T')[0];
      const cell = calendarData[roomId]?.[ds];
      if (cell && cell.status !== 'Available') return false;
    }
    return true;
  };

  const filteredAndSortedRooms = useMemo(() => {
    let result = rooms.filter(r => {
      if (filterRoomType !== 'All' && r.type !== filterRoomType) return false;
      if (searchKeyword && !r.name.toLowerCase().includes(searchKeyword.toLowerCase()) && !r.id.toLowerCase().includes(searchKeyword.toLowerCase())) return false;
      if (r.pricePerNight > maxPrice) return false;
      if (r.capacity < guestCount) return false;
      if (selectedFloor !== 'All' && r.floor !== Number(selectedFloor)) return false;
      if (selectedAmenity !== 'All' && !r.amenities.includes(selectedAmenity)) return false;
      
      // Strict dynamic availability calculation (Customer never sees unavailable suites)
      if (!isRoomAvailableForDates(r.id)) return false;
      
      return true;
    });

    result.sort((a, b) => {
      if (sortBy === 'lowest') return a.pricePerNight - b.pricePerNight;
      if (sortBy === 'highest') return b.pricePerNight - a.pricePerNight;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.reviewCount - a.reviewCount; // Most popular
    });

    return result;
  }, [rooms, filterRoomType, searchKeyword, maxPrice, guestCount, selectedFloor, selectedAmenity, sortBy, checkIn, checkOut, calendarData]);

  const customerCalendarRows = useMemo(() => {
    return rooms.filter(r => {
      if (filterRoomType !== 'All' && r.type !== filterRoomType) return false;
      if (searchKeyword && !r.name.toLowerCase().includes(searchKeyword.toLowerCase()) && !r.id.toLowerCase().includes(searchKeyword.toLowerCase())) return false;
      if (r.pricePerNight > maxPrice) return false;
      if (r.capacity < guestCount) return false;
      if (selectedFloor !== 'All' && r.floor !== Number(selectedFloor)) return false;
      if (selectedAmenity !== 'All' && !r.amenities.includes(selectedAmenity)) return false;
      return true;
    });
  }, [rooms, filterRoomType, searchKeyword, maxPrice, guestCount, selectedFloor, selectedAmenity]);

  const calculateNights = () => {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    return Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24)));
  };

  // Create temporary reservation hold (Blue status in Admin calendar)
  const handleSelectRoomForBooking = (room: Room, startDate = checkIn, endDate = checkOut) => {
    setSelectedRoom(room);
    setBookingSuccess(null);
    setBookingStep('details');
    const reservationStartTime = new Date().toISOString();
    const reservationExpiryTime = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    
    // Lock temporary reservation hold for 15 minutes
    const d1 = new Date(startDate);
    const d2 = new Date(endDate);
    for (let d = new Date(d1); d <= d2; d.setDate(d.getDate() + 1)) {
      const ds = d.toISOString().split('T')[0];
      updateCalendarStatus(room.id, ds, 'Reserved', {
        guestName: user?.name || 'Customer Hold (15m)',
        paymentStatus: 'Pending',
        notes: 'Temporary hold before payment',
        reservationStartTime,
        reservationExpiryTime
      });
    }
  };

  const handleCalendarCellBook = (room: Room, dateStr: string) => {
    const checkout = new Date(dateStr);
    checkout.setDate(checkout.getDate() + 1);
    setCheckIn(dateStr);
    setCheckOut(checkout.toISOString().split('T')[0]);
    handleSelectRoomForBooking(room, dateStr, checkout.toISOString().split('T')[0]);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;
    if (guestCount > selectedRoom.capacity) return; // Over Occupancy Prevention
    
    setIsSubmitting(true);
    try {
      const newBook = await createBooking(
        selectedRoom.id, 
        checkIn, 
        checkOut, 
        specialRequests, 
        guestCount,
        { isCorporate, companyName, companyGst },
        { ...guestDetails, specialRequests: guestDetails.specialRequests || specialRequests },
        { front: identityFrontFile, back: identityBackFile }
      );
      setBookingSuccess(newBook.id);
      setBookingStep('confirmed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateGuestDetails = () => {
    if (guestDetails.fullName.trim().length < 3) return 'Full name must be at least 3 characters.';
    if (!guestDetails.age || guestDetails.age < 18) return 'Primary guest must be at least 18 years old.';
    if (!/^\d{10}$/.test(guestDetails.phoneNumber)) return 'Phone number must be a valid 10-digit mobile number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestDetails.email)) return 'Please enter a valid email address.';
    if (!guestDetails.identityType) return 'Identity card type is required.';
    if (!guestDetails.identityNumber.trim()) return 'Identity card number is required.';
    if (guestDetails.identityType === 'Aadhaar Card' && !/^\d{4}\s?\d{4}\s?\d{4}$/.test(guestDetails.identityNumber)) return 'Aadhaar number must be 12 digits, for example XXXX XXXX XXXX.';
    if (guestDetails.identityType === 'Passport' && !/^[A-Z][0-9]{7}$/i.test(guestDetails.identityNumber)) return 'Passport format should look like A1234567.';
    if (guestDetails.identityType === 'PAN Card' && !/^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(guestDetails.identityNumber)) return 'PAN format should look like ABCDE1234F.';
    if (!guestDetails.address.trim()) return 'Address is required.';
    if (!guestDetails.purposeOfVisit) return 'Purpose of visit is required.';
    if (guestDetails.emergencyContactName.trim().length < 3) return 'Emergency contact name is required.';
    if (!/^\d{10}$/.test(guestDetails.emergencyPhone)) return 'Emergency contact mobile must be a valid 10-digit number.';
    return '';
  };

  const validateUpload = (file: File | null) => {
    if (!file) return '';
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowed.includes(file.type)) return 'Only PDF, PNG, JPG, and JPEG files are allowed.';
    if (file.size > 5 * 1024 * 1024) return 'Uploaded ID document must be under 5 MB.';
    return '';
  };

  // Customer portal bookings filter
  const customerBookings = useMemo(() => {
    return bookings.filter(b => b.guestEmail === (user?.email || 'guest@example.com'));
  }, [bookings, user]);

  const customerInvoices = useMemo(() => {
    return customerBookings
      .map(b => ({ booking: b, invoiceId: `INV-202604-${b.id.toUpperCase()}` }))
      .slice(0, 6);
  }, [customerBookings]);

  const previouslyBookedRooms = useMemo(() => {
    const bookedNames = new Set(customerBookings.map(b => b.roomName));
    return rooms.filter(r => bookedNames.has(r.name)).slice(0, 4);
  }, [rooms, customerBookings]);

  const totalCustomerSpent = useMemo(() => customerBookings.reduce((sum, b) => sum + b.totalAmount, 0), [customerBookings]);
  const totalCustomerNights = useMemo(() => customerBookings.reduce((sum, b) => sum + b.nights, 0), [customerBookings]);

  // Carousel slice helper (Show 2 cards per view on desktop, 1 on mobile)
  const visibleCarouselRooms = useMemo(() => {
    if (filteredAndSortedRooms.length === 0) return [];
    const idx = Math.min(carouselIdx, filteredAndSortedRooms.length - 1);
    const nextIdx = (idx + 1) % filteredAndSortedRooms.length;
    return filteredAndSortedRooms.length === 1 ? [filteredAndSortedRooms[0]] : [filteredAndSortedRooms[idx], filteredAndSortedRooms[nextIdx]];
  }, [filteredAndSortedRooms, carouselIdx]);

  const customerCalendarDates = useMemo(() => {
    const dates: string[] = [];
    const start = new Date(checkIn);
    for (let i = 0; i < 30; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, [checkIn]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32 border-b border-amber-500/10">
        <div className="absolute inset-0 z-0 opacity-25">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=80"
            alt="Luxury Hotel Exterior"
            className="w-full h-full object-cover filter brightness-75 scale-105 transform animate-pulse duration-10000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-medium tracking-wide">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
            <span>EXECUTIVE 5-STAR RESIDENCES & REAL-TIME OPERATIONAL PMS</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold tracking-tight text-white max-w-5xl mx-auto leading-tight">
            The Pinnacle of <span className="text-gold-gradient italic">Luxury Living</span> & Operational Precision.
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            Sri Nirvana Plaza • Experience single source of truth inventory synchronization, dynamic availability, and instant GST accounting in INR.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setActivePortalView('explore')}
              className={`px-8 py-4 rounded-xl font-semibold transition flex items-center gap-2 ${
                activePortalView === 'explore' ? 'bg-gold-gradient text-slate-950 shadow-lg shadow-amber-500/20' : 'bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Explore Available Suites</span>
            </button>
            <button
              onClick={() => setActivePortalView('dashboard')}
              className={`px-8 py-4 rounded-xl font-medium transition flex items-center gap-2 ${
                activePortalView === 'dashboard' ? 'bg-gold-gradient text-slate-950 shadow-lg shadow-amber-500/20 font-semibold' : 'card-glass text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Customer Portal & History ({customerBookings.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* View: Explore Suites & Smart Search */}
      {activePortalView === 'explore' && (
        <section id="residences" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-10">
          
          {/* Smart Search Bar & Filter Controls */}
          <div className="card-glass p-6 sm:p-8 rounded-3xl border border-amber-500/20 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-3">
              <div className="flex items-center gap-2 text-amber-400 font-serif font-bold text-lg">
                <SlidersHorizontal className="w-5 h-5" />
                <span>Dynamic Availability Search & Occupancy Rule</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Sort By:</span>
                <select 
                  value={sortBy} 
                  onChange={e => setSortBy(e.target.value as any)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs font-medium focus:border-amber-500 outline-none"
                >
                  <option value="popular">Most Popular</option>
                  <option value="lowest">Lowest Price First</option>
                  <option value="highest">Highest Price First</option>
                  <option value="rating">Highest Guest Rating</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Check-In Date</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={e => setCheckIn(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white outline-none text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Check-Out Date</label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={e => setCheckOut(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white outline-none text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Keywords / Room Name</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={e => setSearchKeyword(e.target.value)}
                    placeholder="e.g. Grand Suite..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-white focus:border-amber-500 outline-none text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium flex justify-between">
                  <span>Max Price / Night</span>
                  <span className="text-amber-400 font-bold">{formatCurrency(maxPrice)}</span>
                </label>
                <input
                  type="range"
                  min="20000"
                  max="150000"
                  step="5000"
                  value={maxPrice}
                  onChange={e => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-amber-500 mt-2"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium flex justify-between">
                  <span>Guests Count</span>
                  <span className="text-amber-400 font-bold">{guestCount} Guests</span>
                </label>
                <select
                  value={guestCount}
                  onChange={e => setGuestCount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:border-amber-500 outline-none text-xs"
                >
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Guests</option>)}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/80 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-slate-500 mr-1">Floor:</span>
                <select value={selectedFloor} onChange={e=>setSelectedFloor(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-white mr-3">
                  <option value="All">All Floors</option>
                  {allFloors.map(f => <option key={f} value={f}>Floor {f}</option>)}
                </select>

                <span className="text-slate-500 mr-1">Amenities:</span>
                <button
                  onClick={() => setSelectedAmenity('All')}
                  className={`px-2.5 py-1 rounded transition font-medium ${selectedAmenity==='All'?'bg-amber-500 text-slate-950 font-bold':'bg-slate-900 text-slate-400'}`}
                >
                  All
                </button>
                {allAmenities.slice(0, 4).map(am => (
                  <button
                    key={am}
                    onClick={() => setSelectedAmenity(am)}
                    className={`px-2.5 py-1 rounded transition truncate max-w-[110px] font-medium ${selectedAmenity===am?'bg-amber-500 text-slate-950 font-bold':'bg-slate-900 text-slate-400 hover:text-slate-200'}`}
                  >
                    {am}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {roomCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => {
                      setFilterRoomType(cat);
                      setCarouselIdx(0);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      filterRoomType === cat
                        ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white flex items-center gap-3">
                <span>Dynamically Available Suites ({filteredAndSortedRooms.length})</span>
                <span className="px-3 py-1 text-xs bg-emerald-500/20 text-emerald-300 font-sans font-semibold rounded-full border border-emerald-500/30">
                  ● Real-Time Verified
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Unavailable, reserved, blocked, or maintenance rooms are automatically filtered out.
              </p>
            </div>

            {/* Room Carousel Controls */}
            {filteredAndSortedRooms.length > 1 && (
              <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
                <button
                  onClick={() => setCarouselIdx(prev => (prev === 0 ? filteredAndSortedRooms.length - 1 : prev - 1))}
                  className="p-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl transition"
                  title="Previous Suite"
                >
                  <ChevronLeft className="w-5 h-5"/>
                </button>
                <span className="text-xs font-mono text-amber-400 px-3">
                  {carouselIdx + 1} / {filteredAndSortedRooms.length}
                </span>
                <button
                  onClick={() => setCarouselIdx(prev => (prev + 1) % filteredAndSortedRooms.length)}
                  className="p-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl transition"
                  title="Next Suite"
                >
                  <ChevronRight className="w-5 h-5"/>
                </button>
              </div>
            )}
          </div>

          {/* Customer-facing availability calendar: only genuinely available rooms are shown */}
          <div className="overflow-hidden rounded-2xl border border-emerald-900/30 bg-black/80 shadow-xl">
            <div className="flex flex-col gap-1 border-b border-zinc-900 px-4 py-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="text-[9px] font-bold uppercase tracking-[0.35em] text-emerald-400">Customer Portal</div>
                <h3 className="font-serif text-2xl font-bold text-white">Live Available Rooms Calendar</h3>
              </div>
              <p className="text-[10px] text-zinc-500">Green cells can be booked. Gray cells are unavailable and never show internal hotel reasons.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-900 bg-black text-zinc-500">
                    <th className="sticky left-0 z-10 min-w-[180px] border-r border-zinc-900 bg-black px-4 py-3">Room</th>
                    {customerCalendarDates.map(ds => (
                      <th key={ds} className="min-w-[160px] border-r border-zinc-900 px-3 py-2 text-center">
                        <div className="text-[10px] font-bold text-white">{new Date(ds).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</div>
                        <div className="text-[9px] text-zinc-500">{new Date(ds).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {customerCalendarRows.slice(0, 12).map(room => (
                    <tr key={room.id}>
                      <td className="sticky left-0 z-10 border-r border-zinc-900 bg-black px-4 py-3">
                        <div className="font-serif text-base font-bold text-white">Room {room.id.replace('room-', '')}</div>
                        <div className="text-[10px] text-zinc-400">{room.type} • Floor {room.floor} • Max {room.capacity} guests</div>
                        <div className="mt-1 font-mono text-[10px] font-bold text-amber-400">{formatCurrency(room.pricePerNight)}</div>
                      </td>
                      {customerCalendarDates.map(ds => {
                        const isAvailable = (calendarData[room.id]?.[ds]?.status || 'Available') === 'Available';
                        return (
                          <td key={ds} className="border-r border-zinc-900 p-1.5 text-center">
                            <button
                              disabled={!isAvailable}
                              onClick={() => handleCalendarCellBook(room, ds)}
                              className={`flex min-h-[52px] w-full items-center justify-center rounded-xl border px-2 text-[11px] font-black transition ${
                                isAvailable
                                  ? 'border-emerald-600/70 bg-emerald-950/70 text-emerald-200 hover:bg-emerald-900/80'
                                  : 'cursor-not-allowed border-zinc-700 bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {isAvailable ? 'Available' : 'Unavailable'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Room Cards Carousel Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {visibleCarouselRooms.map((room, i) => (
              <div
                key={room?.id || i}
                className="group card-glass rounded-3xl overflow-hidden flex flex-col justify-between transition duration-300 hover:border-amber-500/40 hover:shadow-2xl hover:shadow-amber-500/5"
              >
                {room ? (
                  <>
                    <div className="relative h-72 overflow-hidden">
                      <img
                        src={room.imageUrl}
                        alt={room.name}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition duration-700"
                      />
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-amber-300 text-xs font-semibold uppercase tracking-wider border border-amber-500/30">
                          {room.type}
                        </span>
                        {room.highlight && (
                          <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-950 text-xs font-bold uppercase tracking-wider">
                            {room.highlight}
                          </span>
                        )}
                      </div>
                      <div className="absolute top-4 right-4 flex flex-col gap-1 items-end">
                        <span className="px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md bg-emerald-500/80 text-white border border-emerald-400">
                          ● Dynamically Available
                        </span>
                      </div>
                      <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-xl bg-slate-950/90 backdrop-blur-md border border-white/10 text-white text-sm font-semibold flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                        <span>{room.rating}</span>
                        <span className="text-slate-400 text-xs">({room.reviewCount})</span>
                      </div>
                    </div>

                    <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-2xl font-serif font-bold text-white group-hover:text-amber-300 transition">
                              {room.name}
                            </h3>
                            <span className="text-xs text-slate-400">Floor Level {room.floor} • Max Capacity: {room.capacity} Guests • {room.sizeSqm} sqm</span>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-bold text-amber-400">{formatCurrency(room.pricePerNight)}</span>
                            <span className="text-xs text-slate-400 block">/ night (+ 18% GST)</span>
                          </div>
                        </div>

                        <p className="text-slate-300 text-sm line-clamp-2 leading-relaxed">
                          {room.description}
                        </p>

                        <div className="flex flex-wrap gap-2 pt-2">
                          {room.amenities.slice(0, 4).map((am, idx) => (
                            <span key={idx} className="px-2.5 py-1 rounded-md bg-slate-900/80 text-slate-300 text-xs border border-slate-800">
                              {am}
                            </span>
                          ))}
                        </div>

                        <div className="grid grid-cols-5 gap-2 pt-2">
                          {(room.galleryImages || [room.imageUrl]).slice(0, 5).map((img, idx) => (
                            <img
                              key={idx}
                              src={img}
                              alt={`${room.name} view ${idx + 1}`}
                              className="h-14 w-full rounded-lg border border-slate-800 object-cover opacity-80 transition group-hover:opacity-100"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                        <button
                          onClick={() => openDetail('room', room.id)}
                          className="text-sm font-medium text-slate-400 hover:text-amber-300 transition flex items-center gap-1"
                        >
                          <span>Specs & Architecture</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleSelectRoomForBooking(room)}
                          className="px-6 py-3 rounded-xl font-bold text-sm bg-amber-500 text-slate-950 hover:bg-amber-400 transition shadow-lg shadow-amber-500/10"
                        >
                          Book Now (Reserve Hold)
                        </button>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            ))}
          </div>
          {filteredAndSortedRooms.length === 0 && (
            <div className="card-glass p-12 rounded-3xl text-center space-y-4 border border-slate-800">
              <h3 className="text-xl font-serif text-amber-300">No suites available for selected criteria</h3>
              <p className="text-xs text-slate-400">Please adjust your date range, guest count, or pricing filter.</p>
            </div>
          )}
        </section>
      )}

      {/* View: Customer Dashboard & Booking History */}
      {activePortalView === 'dashboard' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-10 animate-fade-in">
          <div className="card-glass p-8 rounded-3xl border border-amber-500/30 flex flex-col md:flex-row justify-between md:items-center gap-6">
            <div className="flex items-center gap-4">
              <img src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'} alt="Avatar" className="w-16 h-16 rounded-full border-2 border-amber-500 object-cover" />
              <div>
                <h2 className="text-2xl font-serif font-bold text-white">Welcome, {user?.name || 'Distinguished Guest'}</h2>
                <p className="text-xs text-slate-400">{user?.email} • Customer Portal Dashboard</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-slate-900 px-5 py-3 rounded-2xl border border-slate-800 text-right">
                <span className="text-xs text-slate-400 block">Upcoming Stays</span>
                <span className="text-xl font-bold text-amber-400">{customerBookings.filter(b=>b.status==='Confirmed'||b.status==='Reserved'||b.status==='Checked In').length}</span>
              </div>
              <div className="bg-slate-900 px-5 py-3 rounded-2xl border border-slate-800 text-right">
                <span className="text-xs text-slate-400 block">Loyalty Rewards</span>
                <span className="text-xl font-bold text-emerald-400">12,500 pts</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            {[
              ['Upcoming Bookings', customerBookings.filter(b => b.status === 'Confirmed' || b.status === 'Reserved').length, 'text-amber-400'],
              ['Active Stay', customerBookings.filter(b => b.status === 'Checked In').length, 'text-emerald-400'],
              ['Completed Stays', customerBookings.filter(b => b.status === 'Checked Out').length, 'text-blue-300'],
              ['Pending Payments', customerBookings.filter(b => b.paymentStatus === 'Pending').length, 'text-red-300'],
              ['Downloadable Invoices', customerInvoices.length, 'text-purple-300'],
              ['Saved Rooms / Wishlist', previouslyBookedRooms.length, 'text-pink-300'],
              ['Total Nights Stayed', totalCustomerNights, 'text-emerald-300'],
              ['Total Amount Spent', formatCurrency(totalCustomerSpent), 'text-amber-300'],
            ].map(([label, value, color]) => (
              <div key={label} className="card-glass rounded-2xl border border-slate-800 p-4">
                <span className="block text-[11px] text-slate-400">{label}</span>
                <span className={`mt-1 block text-lg font-bold ${color}`}>{value}</span>
              </div>
            ))}
          </div>

          <div className="card-glass rounded-3xl overflow-hidden border border-slate-800/80 space-y-4 p-6 sm:p-8">
            <h3 className="font-serif font-bold text-2xl text-white border-b border-slate-800 pb-4">My Bookings & Stay History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-6">Booking Ref</th>
                    <th className="py-3.5 px-6">Suite Reserved</th>
                    <th className="py-3.5 px-6">Dates & Occupancy</th>
                    <th className="py-3.5 px-6">Total Paid</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {customerBookings.map(b => (
                    <tr key={b.id} className="hover:bg-amber-500/5 transition">
                      <td className="py-4 px-6 font-mono font-semibold text-amber-400">{b.id}</td>
                      <td className="py-4 px-6 font-medium text-white">{b.roomName}</td>
                      <td className="py-4 px-6 text-slate-300">
                        <div>{b.checkIn} → {b.checkOut} ({b.nights} nights)</div>
                        <span className="text-xs text-slate-500">{b.guestsCount || 2} Guests</span>
                      </td>
                      <td className="py-4 px-6 font-semibold text-emerald-400">{formatCurrency(b.totalAmount)}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          b.status === 'Confirmed' || b.status === 'Checked In' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          b.status === 'Cancelled' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 flex flex-wrap items-center gap-2 text-xs">
                        <button
                          onClick={() => openDetail('invoice', `INV-202604-${b.id.toUpperCase()}`)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 text-amber-300 border border-amber-500/30 hover:bg-slate-800 transition flex items-center gap-1 font-medium"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>GST Invoice</span>
                        </button>

                        {b.status === 'Confirmed' || b.status === 'Reserved' ? (
                          <button
                            onClick={() => cancelBooking(b.id)}
                            className="text-red-400 hover:text-red-300 font-medium hover:underline ml-1"
                          >
                            Cancel
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              const rm = rooms.find(r => r.name === b.roomName) || rooms[0];
                              setSelectedRoom(rm);
                              setActivePortalView('explore');
                              setBookingStep('details');
                            }}
                            className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 hover:underline ml-1"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Rebook</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="card-glass rounded-3xl border border-slate-800 p-6 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-white">My Invoices</h3>
              <div className="space-y-3 text-xs">
                {customerInvoices.map(({ booking, invoiceId }) => (
                  <div key={invoiceId} className="flex items-center justify-between rounded-2xl bg-slate-900/80 p-4 border border-slate-800">
                    <div>
                      <div className="font-mono font-bold text-amber-400">{invoiceId}</div>
                      <div className="text-slate-400">{booking.roomName} • GST {formatCurrency(booking.gstAmount)}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => openDetail('invoice', invoiceId)} className="rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-slate-950">View</button>
                      <button onClick={() => window.print()} className="rounded-lg bg-slate-800 px-3 py-1.5 font-bold text-slate-200">Print</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-glass rounded-3xl border border-slate-800 p-6 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-white">Payment History</h3>
              <div className="space-y-3 text-xs">
                {customerBookings.slice(0, 5).map(b => (
                  <div key={`pay-${b.id}`} className="flex items-center justify-between rounded-2xl bg-slate-900/80 p-4 border border-slate-800">
                    <div>
                      <div className="font-mono font-bold text-emerald-400">PAY-{b.id.replace('book-', '')}</div>
                      <div className="text-slate-400">{b.id} • UPI / Card • {b.paymentStatus}</div>
                    </div>
                    <span className="font-bold text-white">{formatCurrency(b.totalAmount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card-glass rounded-3xl border border-slate-800 p-6 space-y-5">
            <h3 className="font-serif text-2xl font-bold text-white">My Rooms</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              {(previouslyBookedRooms.length ? previouslyBookedRooms : rooms.slice(0, 4)).map(room => (
                <div key={room.id} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
                  <img src={room.imageUrl} alt={room.name} className="h-36 w-full object-cover" />
                  <div className="p-4 space-y-2 text-xs">
                    <h4 className="font-serif text-base font-bold text-white">{room.name}</h4>
                    <p className="text-slate-400">{room.type} • {room.amenities.slice(0, 2).join(', ')}</p>
                    <div className="flex gap-2">
                      <button onClick={() => handleSelectRoomForBooking(room)} className="rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-slate-950">Book Again</button>
                      <button className="rounded-lg bg-slate-800 px-3 py-1.5 font-bold text-slate-300">Wishlist</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="card-glass rounded-3xl border border-slate-800 p-6 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-white">Hotel Experience</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {['Reserve Restaurant', 'Book Spa', 'Swimming Pool', 'Gym', 'Conference Hall', 'Banquet Hall', 'Garden', 'Rooftop View'].map(item => (
                  <button key={item} className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-left font-semibold text-slate-200 hover:border-amber-500/40">{item}</button>
                ))}
              </div>
            </div>

            <div className="card-glass rounded-3xl border border-slate-800 p-6 space-y-4">
              <h3 className="font-serif text-2xl font-bold text-white">Notifications</h3>
              <div className="space-y-3 text-xs">
                {['Booking confirmation sent', 'Payment confirmation received', 'Check-in reminder scheduled', 'Promotional spa offer available'].map(note => (
                  <div key={note} className="rounded-xl bg-slate-900 p-3 border border-slate-800 text-slate-300">{note}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="card-glass rounded-3xl border border-slate-800 p-6 space-y-5">
            <h3 className="font-serif text-2xl font-bold text-white">Hotel Gallery</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {rooms.flatMap(r => r.galleryImages || [r.imageUrl]).slice(0, 10).map((img, idx) => (
                <img key={`${img}-${idx}`} src={img} alt={`Sri Nirvana Plaza gallery ${idx + 1}`} className="h-32 w-full rounded-2xl object-cover border border-slate-800" />
              ))}
            </div>
          </div>

          <div className="card-glass rounded-3xl border border-slate-800 p-6 space-y-4">
            <h3 className="font-serif text-2xl font-bold text-white">Profile Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              {['Update Profile', 'Upload Picture', 'Update Phone', 'Save Address', 'Emergency Contact', 'Preferred Room Type', 'Special Preferences', 'Change Password'].map(action => (
                <button key={action} className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-left font-semibold text-slate-200 hover:border-amber-500/40">{action}</button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Structured Booking Flow Modal Drawer (Temporary Reservation Lock) */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="card-glass rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-amber-500/30 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6">
            <button
              onClick={() => setSelectedRoom(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-xl"
            >
              ✕
            </button>

            {/* Booking Flow Step Indicator */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 text-xs font-semibold">
              {[
                { id: 'details', label: '1. Select & Dates' },
                { id: 'occupancy', label: '2. Guests & Rule' },
                { id: 'guest', label: '3. Guest ID' },
                { id: 'payment', label: '4. Payment' },
                { id: 'confirmed', label: '5. Confirmed Invoice' }
              ].map((st, i) => (
                <div key={st.id} className={`flex items-center gap-1 ${
                  bookingStep === st.id ? 'text-amber-400 font-bold' : 
                  (i < ['details','occupancy','guest','payment','confirmed'].indexOf(bookingStep) ? 'text-emerald-400' : 'text-slate-600')
                }`}>
                  <span>{st.label}</span>
                </div>
              ))}
            </div>

            {bookingStep === 'confirmed' && bookingSuccess ? (
              <div className="text-center py-8 space-y-6 animate-fade-in">
                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-serif font-bold text-white">Booking Confirmed at Sri Nirvana Plaza</h3>
                  <p className="text-slate-300 text-sm">
                    Booking ID: <span className="text-amber-400 font-mono font-bold">{bookingSuccess}</span>
                  </p>
                </div>
                <p className="text-slate-400 text-sm max-w-md mx-auto">
                  Payment success: Reserved → Booked (Red Calendar status). Official 18% GST Tax Invoice generated, saved to database, and downloaded locally.
                </p>
                <div className="pt-4 flex justify-center items-center gap-3 flex-wrap">
                  <button
                    onClick={() => openDetail('booking', bookingSuccess)}
                    className="px-5 py-3 rounded-xl bg-gold-gradient text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20"
                  >
                    View Official Invoice
                  </button>

                  <button
                    onClick={() => {
                      setSelectedRoom(null);
                      setActivePortalView('dashboard');
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-800 text-slate-200 font-medium text-sm hover:bg-slate-700"
                  >
                    Customer Portal
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-6">
                
                {bookingStep === 'details' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Step 1: Select Check-In & Check-Out Dates</span>
                      <h3 className="text-2xl font-serif font-bold text-white">{selectedRoom.name}</h3>
                      <p className="text-xs text-slate-400">Rate: {formatCurrency(selectedRoom.pricePerNight)} / night (+ 18% GST automatically calculated)</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-300 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-amber-400" />
                          <span>Check-In Date</span>
                        </label>
                        <input
                          type="date"
                          value={checkIn}
                          onChange={e => setCheckIn(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-300 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-amber-400" />
                          <span>Check-Out Date</span>
                        </label>
                        <input
                          type="date"
                          value={checkOut}
                          onChange={e => setCheckOut(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setBookingStep('occupancy')}
                        className="px-6 py-3 rounded-xl bg-gold-gradient text-slate-950 font-semibold text-sm flex items-center gap-2"
                      >
                        <span>Next: Choose Guests & Validate Occupancy</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {bookingStep === 'occupancy' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Step 2: Choose Guests & Occupancy Validation</span>
                      <h3 className="text-xl font-serif font-bold text-white">Occupancy Validation (Max: {selectedRoom.capacity})</h3>
                    </div>

                    <div className="space-y-2 bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
                      <label className="text-xs font-medium text-slate-300 flex justify-between">
                        <span>Select Total Guests</span>
                        <span className="text-amber-400 font-bold">{guestCount} Guests</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="6"
                        value={guestCount}
                        onChange={e => setGuestCount(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                      {guestCount > selectedRoom.capacity ? (
                        <div className="p-3 mt-2 bg-red-500/20 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-center gap-2 font-medium">
                          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                          <span>Occupancy Violation: Room maximum capacity is {selectedRoom.capacity} guests. You cannot proceed with {guestCount}.</span>
                        </div>
                      ) : (
                        <div className="text-xs text-emerald-400 font-semibold pt-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Occupancy Validated: Within {selectedRoom.capacity} guests limit.</span>
                        </div>
                      )}
                    </div>

                    {/* Corporate Booking Toggle */}
                    <div className="space-y-3 bg-slate-900/60 p-5 rounded-2xl border border-slate-800 text-xs">
                      <label className="flex items-center gap-2 font-semibold text-amber-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isCorporate}
                          onChange={e => setIsCorporate(e.target.checked)}
                          className="rounded accent-amber-500 w-4 h-4"
                        />
                        <Building className="w-4 h-4" />
                        <span>Corporate Booking & Company GST Billing</span>
                      </label>
                      {isCorporate && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                          <input
                            type="text"
                            placeholder="Company Name"
                            value={companyName}
                            onChange={e => setCompanyName(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white outline-none"
                            required={isCorporate}
                          />
                          <input
                            type="text"
                            placeholder="Company GSTIN"
                            value={companyGst}
                            onChange={e => setCompanyGst(e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white outline-none"
                            required={isCorporate}
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-300 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-amber-400" />
                        <span>Special Requests / Concierge Notes</span>
                      </label>
                      <textarea
                        rows={2}
                        value={specialRequests}
                        onChange={e => setSpecialRequests(e.target.value)}
                        placeholder="e.g. Vintage Champagne chilled on arrival, feather-free bedding..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="pt-4 flex justify-between">
                      <button
                        type="button"
                        onClick={() => setBookingStep('details')}
                        className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        disabled={guestCount > selectedRoom.capacity}
                        onClick={() => setBookingStep('guest')}
                        className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition ${
                          guestCount <= selectedRoom.capacity ? 'bg-gold-gradient text-slate-950' : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        Continue to Guest Details
                      </button>
                    </div>
                  </div>
                )}

                {bookingStep === 'guest' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Step 3: Guest Details & Identity Verification</span>
                      <h3 className="text-xl font-serif font-bold text-white">Primary Guest Information</h3>
                    </div>

                    {guestFormError && (
                      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-semibold text-red-300">
                        {guestFormError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <input value={guestDetails.fullName} onChange={e=>setGuestDetails(v=>({...v, fullName:e.target.value}))} placeholder="Full Name *" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <input type="number" value={guestDetails.age} onChange={e=>setGuestDetails(v=>({...v, age:Number(e.target.value)}))} placeholder="Age *" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <select value={guestDetails.gender} onChange={e=>setGuestDetails(v=>({...v, gender:e.target.value as any}))} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none">
                        <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                      </select>
                      <input type="date" value={guestDetails.dateOfBirth} onChange={e=>setGuestDetails(v=>({...v, dateOfBirth:e.target.value}))} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <input value={guestDetails.phoneNumber} onChange={e=>setGuestDetails(v=>({...v, phoneNumber:e.target.value.replace(/\D/g,'').slice(0,10)}))} placeholder="10-digit Mobile Number *" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <input value={guestDetails.email} onChange={e=>setGuestDetails(v=>({...v, email:e.target.value}))} placeholder="Email Address *" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <input value={guestDetails.nationality} onChange={e=>setGuestDetails(v=>({...v, nationality:e.target.value}))} placeholder="Nationality *" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <select value={guestDetails.purposeOfVisit} onChange={e=>setGuestDetails(v=>({...v, purposeOfVisit:e.target.value as any}))} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none">
                        {['Business','Tourism','Family','Medical','Conference','Marriage','Other'].map(p=><option key={p}>{p}</option>)}
                      </select>
                    </div>

                    <textarea value={guestDetails.address} onChange={e=>setGuestDetails(v=>({...v, address:e.target.value}))} placeholder="Full Address *" rows={2} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                      <select value={guestDetails.identityType} onChange={e=>setGuestDetails(v=>({...v, identityType:e.target.value as any, identityNumber:''}))} className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none">
                        {['Aadhaar Card','Passport','Driving Licence','Voter ID','PAN Card','Government Employee ID','Military ID','OCI Card','Other Government Issued ID'].map(id=><option key={id}>{id}</option>)}
                      </select>
                      <input value={guestDetails.identityNumber} onChange={e=>setGuestDetails(v=>({...v, identityNumber:e.target.value.toUpperCase()}))} placeholder="Identity Card Number *" className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none" />
                      <label className="rounded-xl border border-dashed border-slate-700 bg-slate-950 px-4 py-3 text-slate-300">
                        Front ID Upload (PDF/JPG/PNG, max 5MB)
                        <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e=>setIdentityFrontFile(e.target.files?.[0] || null)} className="mt-2 block w-full text-xs" />
                      </label>
                      <label className="rounded-xl border border-dashed border-slate-700 bg-slate-950 px-4 py-3 text-slate-300">
                        Back ID Upload (Optional)
                        <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e=>setIdentityBackFile(e.target.files?.[0] || null)} className="mt-2 block w-full text-xs" />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <input value={guestDetails.occupation} onChange={e=>setGuestDetails(v=>({...v, occupation:e.target.value}))} placeholder="Occupation (Optional)" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <input value={guestDetails.companyName} onChange={e=>setGuestDetails(v=>({...v, companyName:e.target.value}))} placeholder="Company Name (Optional)" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <input value={guestDetails.emergencyContactName} onChange={e=>setGuestDetails(v=>({...v, emergencyContactName:e.target.value}))} placeholder="Emergency Contact Name *" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <input value={guestDetails.emergencyRelationship} onChange={e=>setGuestDetails(v=>({...v, emergencyRelationship:e.target.value}))} placeholder="Relationship *" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                      <input value={guestDetails.emergencyPhone} onChange={e=>setGuestDetails(v=>({...v, emergencyPhone:e.target.value.replace(/\D/g,'').slice(0,10)}))} placeholder="Emergency Mobile *" className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-white outline-none" />
                    </div>

                    <textarea value={guestDetails.specialRequests} onChange={e=>setGuestDetails(v=>({...v, specialRequests:e.target.value}))} placeholder="Special Requests: Early check-in, high floor, extra bed..." rows={2} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none" />

                    <div className="flex justify-between border-t border-slate-800 pt-4">
                      <button type="button" onClick={() => setBookingStep('occupancy')} className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">Back</button>
                      <button
                        type="button"
                        onClick={() => {
                          const fileError = validateUpload(identityFrontFile) || validateUpload(identityBackFile);
                          const formError = validateGuestDetails() || fileError;
                          setGuestFormError(formError);
                          if (!formError) setBookingStep('payment');
                        }}
                        className="px-6 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-semibold text-sm"
                      >
                        Review Booking & Continue to Payment
                      </button>
                    </div>
                  </div>
                )}

                {bookingStep === 'payment' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Step 3: Secure Payment & GST Breakdown</span>
                      <h3 className="text-xl font-serif font-bold text-white">Review Charges ({calculateNights()} Nights)</h3>
                    </div>

                    <InvoiceSummaryBadge subtotal={selectedRoom.pricePerNight * calculateNights()} />

                    <div className="rounded-2xl border border-amber-500/20 bg-slate-900/80 p-5 text-xs space-y-3">
                      <h4 className="font-serif text-lg font-bold text-white">Booking Summary & Identity Status</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-300">
                        <p><span className="text-slate-500">Room:</span> {selectedRoom.name}</p>
                        <p><span className="text-slate-500">Guests:</span> {guestCount} / {selectedRoom.capacity}</p>
                        <p><span className="text-slate-500">Guest:</span> {guestDetails.fullName}</p>
                        <p><span className="text-slate-500">Phone:</span> {guestDetails.phoneNumber}</p>
                        <p><span className="text-slate-500">ID Type:</span> {guestDetails.identityType}</p>
                        <p><span className="text-slate-500">ID Status:</span> <span className="font-bold text-amber-400">Pending hotel verification</span></p>
                      </div>
                      <p className="border-t border-slate-800 pt-3 text-slate-400">
                        By proceeding, you confirm the information provided is accurate and agree to Sri Nirvana Plaza booking, cancellation, GST, and identity verification policies.
                      </p>
                    </div>

                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
                      <div className="flex items-center gap-2 text-blue-300 font-semibold mb-1">
                        <ShieldCheck className="w-4 h-4 text-blue-400" />
                        <span>Temporary Reservation Lock Active (Reserved Status)</span>
                      </div>
                      <p>Room status is marked Blue (Reserved) on the Admin Calendar. Completing payment turns status Red (Booked) and generates your GST Invoice.</p>
                    </div>

                    <div className="pt-4 flex items-center justify-between gap-3 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setBookingStep('occupancy')}
                        className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-medium text-sm hover:bg-slate-700 transition"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20 hover:brightness-110 transition flex items-center gap-2"
                      >
                        {isSubmitting ? 'Processing Payment...' : 'Complete Payment & Confirm Booking'}
                        <ShieldCheck className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      {/* Guest Reviews Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 space-y-12">
        <div className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div className="space-y-1">
            <span className="text-amber-400 text-sm font-semibold tracking-wider uppercase">Testimonials</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">Stories from Distinguished Guests</h2>
          </div>
          <div className="flex items-center gap-1 text-amber-400 font-semibold text-lg">
            <Star className="w-5 h-5 fill-amber-400" />
            <span>4.95 / 5.0 Average Rating</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map(rev => (
            <div key={rev.id} className="card-glass p-8 rounded-2xl space-y-4 border border-white/5 relative">
              <div className="flex items-center justify-between">
                <div className="flex gap-1 text-amber-400">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs text-slate-500">{rev.date}</span>
              </div>
              <h4 className="font-serif font-semibold text-white text-lg">{rev.title}</h4>
              <p className="text-slate-300 text-sm leading-relaxed italic">"{rev.comment}"</p>
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <span className="font-medium text-slate-200 text-sm">{rev.guestName}</span>
                <span className="text-xs px-2.5 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  {rev.roomType}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
