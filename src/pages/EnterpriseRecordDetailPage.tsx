import React from 'react';
import { useHotel } from '../context/HotelContext';
import { ArrowLeft, ShieldCheck, Printer, CheckCircle2, Calendar, DollarSign, QrCode, FileText, UserCheck, Wrench } from 'lucide-react';
import { downloadInvoicePDFLocally, formatCurrency } from '../utils/invoiceHelper';

export const EnterpriseRecordDetailPage: React.FC = () => {
  const { 
    selectedRecordId, 
    selectedRecordType, 
    rooms, 
    bookings, 
    invoices, 
    automationLogs, 
    guests, 
    housekeepingTasks, 
    maintenanceTickets, 
    staffMembers, 
    setActivePage,
    verifyGuestIdentity
  } = useHotel();

  if (!selectedRecordId || !selectedRecordType) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-8 text-center">
        <p>Record not specified.</p>
        <button onClick={() => setActivePage('admin')} className="mt-4 px-4 py-2 bg-amber-500 text-slate-950 rounded">
          Return to Admin
        </button>
      </div>
    );
  }

  let record: any = null;
  if (selectedRecordType === 'room') record = rooms.find(r => r.id === selectedRecordId);
  if (selectedRecordType === 'booking') record = bookings.find(b => b.id === selectedRecordId);
  if (selectedRecordType === 'invoice') record = invoices.find(i => i.id === selectedRecordId);
  if (selectedRecordType === 'log') record = automationLogs.find(l => l.id === selectedRecordId);
  if (selectedRecordType === 'guest') record = guests.find(g => g.id === selectedRecordId);
  if (selectedRecordType === 'task') record = housekeepingTasks.find(t => t.id === selectedRecordId);
  if (selectedRecordType === 'maintenance') record = maintenanceTickets.find(m => m.id === selectedRecordId);
  if (selectedRecordType === 'staff') record = staffMembers.find(s => s.id === selectedRecordId);

  if (!record) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-8 text-center space-y-4">
        <h2 className="text-2xl font-serif">Record Not Found</h2>
        <button onClick={() => setActivePage('admin')} className="px-6 py-2.5 bg-amber-500 text-slate-950 font-semibold rounded-xl">
          Back to Command Center
        </button>
      </div>
    );
  }

  const invoiceForBooking = selectedRecordType === 'booking'
    ? invoices.find(inv => inv.bookingId === record.id)
    : null;

  const buildInvoiceFromBooking = () => {
    if (invoiceForBooking) return invoiceForBooking;
    return {
      id: `INV-${new Date().getFullYear()}-${record.id}`,
      bookingId: record.id,
      guestName: record.guestName,
      guestEmail: record.guestEmail,
      roomName: record.roomName,
      checkIn: record.checkIn,
      checkOut: record.checkOut,
      subtotal: record.subtotal,
      gstRate: 0.18,
      cgst: record.gstAmount / 2,
      sgst: record.gstAmount / 2,
      gstAmount: record.gstAmount,
      totalDue: record.totalAmount,
      status: record.paymentStatus === 'Paid' ? 'Paid' as const : 'Unpaid' as const,
      issuedAt: record.createdAt || new Date().toISOString(),
      items: [
        { description: `Room Stay: ${record.roomName} (${record.nights} Nights)`, amount: record.subtotal, category: 'Room Rate' }
      ],
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=INVOICE_${record.id}_AMOUNT_${record.totalAmount}`
    };
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 pb-24 animate-fade-in">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <button
          onClick={() => setActivePage('admin')}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-2 text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Command Center</span>
        </button>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>INSPECTOR: [{String(selectedRecordType).toUpperCase()}]</span>
        </div>
      </div>

      <div className="card-glass rounded-3xl p-8 sm:p-12 border border-amber-500/30 space-y-8 relative shadow-2xl">
        <div className="space-y-2 border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-amber-400 font-bold block">RECORD ID: {record.id}</span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">
              {record.name || record.roomName || record.trigger || record.guestName || `Invoice ${record.id}`}
            </h1>
            <p className="text-xs text-slate-400">
              Stored in Firebase / Firestore Mirror • Synchronized with Python Backend
            </p>
          </div>
          {record.qrCodeUrl && (
            <div className="p-2 bg-white rounded-xl shadow border border-amber-500/30 w-24 h-24 flex items-center justify-center">
              <img src={record.qrCodeUrl} alt="QR Code" className="w-20 h-20" />
            </div>
          )}
        </div>

        {/* Dynamic Detail Sections */}
        {selectedRecordType === 'room' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400">Base Price</span>
                <span className="text-xl font-bold text-amber-400 block">${record.pricePerNight} / night</span>
              </div>
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400">Capacity & Size</span>
                <span className="text-xl font-bold text-white block">{record.capacity} Guests • {record.sizeSqm} sqm</span>
              </div>
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400">Status</span>
                <span className="text-xl font-bold text-emerald-400 block">{record.status}</span>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-serif font-semibold text-lg text-amber-300">Description</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{record.description}</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-serif font-semibold text-lg text-amber-300">VIP Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {record.amenities?.map((am: string, i: number) => (
                  <span key={i} className="px-3 py-1.5 rounded-lg bg-slate-900 text-slate-200 text-xs border border-slate-800 font-medium">
                    {am}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedRecordType === 'booking' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
                <h3 className="font-serif font-semibold text-amber-300 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span>Guest Profile</span>
                </h3>
                <div className="text-sm space-y-1">
                  <p><span className="text-slate-400">Name:</span> {record.guestName}</p>
                  <p><span className="text-slate-400">Email:</span> {record.guestEmail}</p>
                  <p><span className="text-slate-400">Phone:</span> {record.guestPhone || 'On File'}</p>
                  <p><span className="text-slate-400">Occupancy:</span> {record.guestsCount || 2} Guests (Validated)</p>
                  <p><span className="text-slate-400">VIP Status:</span> {record.vipStatus ? 'Active Priority' : 'Standard'}</p>
                  {record.corporateCompany && (
                    <p className="text-amber-400 font-semibold mt-1">🏢 Corporate: {record.corporateCompany} (GST: {record.corporateGst || 'N/A'})</p>
                  )}
                </div>
              </div>
              <div className="space-y-3 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
                <h3 className="font-serif font-semibold text-amber-300 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Stay Itinerary</span>
                </h3>
                <div className="text-sm space-y-1">
                  <p><span className="text-slate-400">Suite:</span> {record.roomName}</p>
                  <p><span className="text-slate-400">Check-in:</span> {record.checkIn}</p>
                  <p><span className="text-slate-400">Check-out:</span> {record.checkOut} ({record.nights} nights)</p>
                  <p><span className="text-slate-400">Status:</span> <span className="text-emerald-400 font-semibold">{record.status}</span></p>
                </div>
              </div>
            </div>

            {record.guestDetails && (
              <div className="space-y-5 rounded-2xl border border-blue-500/20 bg-slate-900/80 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-white">Guest Details & Identity Verification</h3>
                    <p className="text-xs text-slate-400">Restricted staff view. Identity access is audited.</p>
                  </div>
                  <button
                    onClick={() => verifyGuestIdentity(record.id)}
                    className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Identity Verified
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-300">
                  <p><span className="text-slate-500">Full Name:</span> {record.guestDetails.fullName}</p>
                  <p><span className="text-slate-500">Age:</span> {record.guestDetails.age}</p>
                  <p><span className="text-slate-500">Gender:</span> {record.guestDetails.gender}</p>
                  <p><span className="text-slate-500">Mobile:</span> {record.guestDetails.phoneNumber}</p>
                  <p><span className="text-slate-500">Email:</span> {record.guestDetails.email}</p>
                  <p><span className="text-slate-500">Nationality:</span> {record.guestDetails.nationality}</p>
                  <p className="sm:col-span-3"><span className="text-slate-500">Address:</span> {record.guestDetails.address}</p>
                  <p><span className="text-slate-500">Identity Type:</span> {record.guestDetails.identityType}</p>
                  <p><span className="text-slate-500">Identity Number:</span> <span className="font-mono text-amber-300">{record.guestDetails.identityNumber}</span></p>
                  <p><span className="text-slate-500">Verification:</span> <span className="font-bold text-emerald-400">{record.guestDetails.verificationStatus || 'Pending'}</span></p>
                  <p><span className="text-slate-500">Purpose:</span> {record.guestDetails.purposeOfVisit}</p>
                  <p><span className="text-slate-500">Occupation:</span> {record.guestDetails.occupation || 'N/A'}</p>
                  <p><span className="text-slate-500">Company:</span> {record.guestDetails.companyName || 'N/A'}</p>
                  <p><span className="text-slate-500">Emergency:</span> {record.guestDetails.emergencyContactName}</p>
                  <p><span className="text-slate-500">Relationship:</span> {record.guestDetails.emergencyRelationship}</p>
                  <p><span className="text-slate-500">Emergency Phone:</span> {record.guestDetails.emergencyPhone}</p>
                </div>

                <div className="flex flex-wrap gap-3 text-xs">
                  {record.guestDetails.identityFrontUrl && (
                    <a href={record.guestDetails.identityFrontUrl} target="_blank" className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 font-bold text-amber-300">View Front ID</a>
                  )}
                  {record.guestDetails.identityBackUrl && (
                    <a href={record.guestDetails.identityBackUrl} target="_blank" className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 font-bold text-amber-300">View Back ID</a>
                  )}
                  {record.guestDetails.verifiedBy && (
                    <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 font-bold text-emerald-300">Verified by {record.guestDetails.verifiedBy} at {record.guestDetails.verifiedAt}</span>
                  )}
                </div>
              </div>
            )}

            {/* GST Financial Breakdown */}
            <div className="space-y-3 bg-slate-900 p-6 rounded-2xl border border-amber-500/20">
              <h3 className="font-serif font-semibold text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-400" />
                <span>18% GST Financial Breakdown & Room Service Charges</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <span className="text-xs text-slate-400 block">Subtotal (Room + Room Service)</span>
                  <span className="text-lg font-bold text-slate-200">{formatCurrency(record.subtotal)}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">18% GST (CGST 9% + SGST 9%)</span>
                  <span className="text-lg font-bold text-amber-400">{formatCurrency(record.gstAmount)}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Total Paid ({record.paymentStatus})</span>
                  <span className="text-lg font-bold text-emerald-400">{formatCurrency(record.totalAmount)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-4 print:hidden">
                <button
                  onClick={() => downloadInvoicePDFLocally(buildInvoiceFromBooking(), record)}
                  className="rounded-xl bg-gold-gradient px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110"
                >
                  📥 Download Invoice PDF
                </button>
                <button
                  onClick={() => window.print()}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-slate-800"
                >
                  Print
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-serif font-semibold text-amber-300">Concierge Special Requests</h3>
              <p className="text-slate-300 text-sm bg-slate-900/50 p-4 rounded-xl border border-slate-800/80">
                {record.specialRequests || 'No special requests submitted.'}
              </p>
            </div>
          </div>
        )}

        {selectedRecordType === 'invoice' && (
          <div className="space-y-8 print:bg-white print:text-black">
            <div className="bg-slate-900/90 p-8 rounded-2xl border border-slate-800 font-mono text-sm space-y-6 text-slate-200 print:bg-white print:text-black print:border-none">
              <div className="flex flex-col sm:flex-row justify-between items-center border-b border-slate-800 pb-6 gap-4">
                <div className="text-center sm:text-left">
                  <h2 className="text-xl font-bold text-white font-serif tracking-widest uppercase print:text-black">SRI NIRVANA PLAZA</h2>
                  <p className="text-xs text-slate-400 print:text-slate-700">Luxury Hotel & Residences • Global Extranet</p>
                  <p className="text-xs text-amber-400 font-bold print:text-black">GSTIN: FR88992837482</p>
                </div>
                <div className="flex items-center gap-4">
                  {record.qrCodeUrl ? (
                    <div className="p-1.5 bg-white rounded border border-slate-700">
                      <img src={record.qrCodeUrl} alt="Invoice QR" className="w-16 h-16" />
                    </div>
                  ) : (
                    <div className="p-2 bg-white text-slate-950 rounded flex items-center justify-center">
                      <QrCode className="w-12 h-12" />
                    </div>
                  )}
                  <div className="text-right text-xs">
                    <p className="font-bold text-amber-400 text-sm print:text-black">{record.id}</p>
                    <p className="text-slate-400 print:text-slate-700">Issued: {record.issuedAt?.slice(0, 10)}</p>
                    <p className="text-emerald-400 font-bold print:text-black">STATUS: {record.status}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-xs text-slate-400 border-b border-slate-800 pb-4 print:text-slate-800">
                <div>
                  <p className="text-slate-200 font-bold print:text-black">BILLED TO (GUEST / CORPORATE):</p>
                  <p className="font-semibold text-white print:text-black">{record.guestName}</p>
                  <p>{record.guestEmail}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-200 font-bold print:text-black">BOOKING REFERENCE:</p>
                  <p className="text-amber-400 font-bold print:text-black">{record.bookingId}</p>
                  <p>Room: {record.roomName}</p>
                  <p>{record.checkIn} → {record.checkOut}</p>
                </div>
              </div>

              {/* Itemized charges table */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-bold text-slate-300 pb-2 border-b border-slate-800 print:text-black print:border-slate-400">
                  <span>Description & Category</span>
                  <span>Amount (INR)</span>
                </div>
                {record.items?.length ? (
                  record.items.map((it: any, i: number) => (
                    <div key={i} className="flex justify-between py-1.5 border-b border-slate-800/40 print:border-slate-200">
                      <span><strong className="text-amber-300 print:text-black">[{it.category}]</strong> {it.description}</span>
                      <span className="font-medium text-white print:text-black">{formatCurrency(it.amount)}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex justify-between py-1.5">
                    <span>Room Stay: {record.roomName}</span>
                    <span>{formatCurrency(record.subtotal)}</span>
                  </div>
                )}
                
                <div className="pt-4 flex justify-between py-1 text-slate-400 print:text-slate-800">
                  <span>Subtotal (Net Amount)</span>
                  <span className="font-semibold text-slate-200 print:text-black">{formatCurrency(record.subtotal)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-400 print:text-slate-800">
                  <span>CGST (9%)</span>
                  <span>{formatCurrency(record.cgst || (record.gstAmount / 2))}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-400 print:text-slate-800">
                  <span>SGST (9%)</span>
                  <span>{formatCurrency(record.sgst || (record.gstAmount / 2))}</span>
                </div>
              </div>

              <div className="pt-4 border-t-2 border-amber-500/60 flex justify-between font-bold text-lg text-amber-400 print:text-black print:border-black">
                <span>TOTAL DUE / PAID (inc. 18% GST in INR)</span>
                <span>{formatCurrency(record.totalDue)}</span>
              </div>
              
              <div className="pt-4 text-[10px] text-slate-500 text-center print:text-slate-600">
                Official Computer Generated GST Tax Invoice • Sri Nirvana Plaza Hospitality Group • Scan QR Code to verify authenticity
              </div>
            </div>

            <div className="flex justify-end items-center gap-3 print:hidden flex-wrap pt-4 border-t border-slate-800">
              <span className="text-xs font-semibold text-slate-400 mr-1">Invoice Options:</span>

              {/* Print */}
              <button
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 font-semibold text-xs flex items-center gap-1.5 hover:bg-slate-800 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>

              {/* Download PDF Option */}
              <button
                onClick={() => {
                  const content = `
                    <!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${record.id}</title>
                    <style>body{font-family:sans-serif;padding:40px;color:#111827;max-width:750px;margin:0 auto;background:#fff;}th,td{padding:12px;border-bottom:1px solid #e5e7eb;text-align:left;font-size:14px;}th{background:#f3f4f6;font-size:13px;}</style></head>
                    <body>
                    <div style="text-align:center;border-bottom:2px solid #b45309;padding-bottom:20px;">
                      <h1 style="color:#b45309;margin:0;font-size:26px;">SRI NIRVANA PLAZA</h1>
                      <p style="color:#4b5563;margin:5px 0;">Luxury Hotel & Residences • Computer Generated Tax Invoice</p>
                      <p style="font-weight:bold;margin:5px 0;">GSTIN: FR88992837482</p>
                    </div>
                    <div style="display:flex;justify-content:space-between;margin:30px 0;">
                      <div><strong>Billed To:</strong><br>${record.guestName}<br>${record.guestEmail}</div>
                      <div style="text-align:right;"><strong>Invoice No:</strong> ${record.id}<br><strong>Booking ID:</strong> ${record.bookingId}<br><strong>Issued:</strong> ${record.issuedAt?.slice(0,10)}</div>
                    </div>
                    <table style="width:100%;border-collapse:collapse;margin-bottom:30px;"><thead><tr><th>Description</th><th style="text-align:right;">Amount (INR)</th></tr></thead>
                    <tbody>
                    ${record.items?.length ? record.items.map((it:any) => `<tr><td>[${it.category}] ${it.description}</td><td style="text-align:right;">${formatCurrency(it.amount)}</td></tr>`).join('') : `<tr><td>Room Stay & Services (${record.roomName})</td><td style="text-align:right;">${formatCurrency(record.subtotal)}</td></tr>`}
                    </tbody></table>
                    <div style="text-align:right;font-size:15px;line-height:1.6;">
                      <div>Subtotal: ${formatCurrency(record.subtotal)}</div>
                      <div>CGST (9%): ${formatCurrency(record.cgst || (record.gstAmount/2))}</div>
                      <div>SGST (9%): ${formatCurrency(record.sgst || (record.gstAmount/2))}</div>
                      <h3 style="color:#b45309;border-top:2px solid #b45309;padding-top:10px;">Total Paid (inc. 18% GST): ${formatCurrency(record.totalDue)}</h3>
                    </div>
                    <p style="text-align:center;font-size:11px;color:#9ca3af;margin-top:50px;">Official Computer Generated GST Compliant PDF Record • Scan QR Code at Front Desk</p>
                    </body></html>
                  `;
                  const blob = new Blob([content], { type: 'application/pdf' }); // Saved locally in document Blob format
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `Sri_Nirvana_Plaza_Invoice_${record.id}.pdf`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="px-6 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:brightness-110 transition shadow-lg shadow-amber-500/20"
              >
                <span>📥 Download PDF</span>
              </button>
            </div>
          </div>
        )}

        {selectedRecordType === 'guest' && (
          <div className="space-y-6">
            <div className="flex items-center gap-6 bg-slate-900 p-6 rounded-2xl border border-slate-800">
              <img src={record.photo} alt={record.name} className="w-20 h-20 rounded-full border-2 border-amber-500 object-cover" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-white">{record.name}</h2>
                  {record.vipStatus && <span className="px-2 py-0.5 bg-amber-500 text-slate-950 text-xs font-bold rounded">VIP</span>}
                  {record.isCorporate && <span className="px-2 py-0.5 bg-blue-500 text-white text-xs font-bold rounded">Corporate</span>}
                  {record.blacklisted && <span className="px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded">Blacklisted</span>}
                </div>
                <p className="text-sm text-slate-400">{record.email} • {record.phone}</p>
                <p className="text-xs text-amber-400">Previous Visits: {record.previousVisits} Stays</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-2">
                <h3 className="font-semibold text-amber-300 flex items-center gap-1.5"><UserCheck className="w-4 h-4"/> ID Proof & Nationality</h3>
                <p><span className="text-slate-400">ID Type:</span> {record.idProofType}</p>
                <p><span className="text-slate-400">ID / Passport Number:</span> <span className="font-mono text-amber-400 font-bold">{record.idProofNumber}</span></p>
                <p><span className="text-slate-400">Nationality:</span> {record.nationality}</p>
              </div>
              <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-2">
                <h3 className="font-semibold text-amber-300 flex items-center gap-1.5"><FileText className="w-4 h-4"/> Address & Contact Info</h3>
                <p><span className="text-slate-400">Address:</span> {record.address}</p>
                <p><span className="text-slate-400">Emergency Contact:</span> {record.emergencyContact}</p>
                {record.companyName && <p><span className="text-slate-400">Company:</span> {record.companyName} (GST: {record.companyGst || 'N/A'})</p>}
              </div>
            </div>

            {record.specialRequests && (
              <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-1">
                <h3 className="text-xs font-bold text-amber-400 uppercase">Special Preferences on File</h3>
                <p className="text-sm text-slate-200">{record.specialRequests}</p>
              </div>
            )}
          </div>
        )}

        {selectedRecordType === 'task' && (
          <div className="space-y-6">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                  {record.roomName}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  record.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                }`}>
                  {record.status}
                </span>
              </div>
              <h3 className="text-xl font-serif font-bold text-white">Housekeeping Assignment: {record.id}</h3>
              <div className="text-sm space-y-2 text-slate-300">
                <p><span className="text-slate-500">Assigned Housekeeper:</span> {record.assignedTo}</p>
                <p><span className="text-slate-500">Priority:</span> {record.priority}</p>
                <p><span className="text-slate-500">Remarks:</span> {record.remarks}</p>
                <p><span className="text-slate-500">Timestamp:</span> {record.timeStarted || 'Today'}</p>
              </div>
            </div>
          </div>
        )}

        {selectedRecordType === 'maintenance' && (
          <div className="space-y-6">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                  {record.roomName}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                  Priority: {record.priority}
                </span>
              </div>
              <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                <Wrench className="w-5 h-5 text-amber-400" />
                <span>{record.category} Ticket ({record.id})</span>
              </h3>
              <div className="text-sm space-y-2 text-slate-300">
                <p><span className="text-slate-500">Assigned Technician:</span> {record.assignedStaff}</p>
                <p><span className="text-slate-500">Estimated Cost:</span> ${record.estimatedCost}</p>
                <p><span className="text-slate-500">Status:</span> <span className="text-amber-400 font-semibold">{record.status}</span></p>
                <p><span className="text-slate-500">Expected Completion:</span> {record.expectedCompletion?.slice(0, 10)}</p>
                <p><span className="text-slate-500">Remarks:</span> {record.remarks}</p>
              </div>
            </div>
          </div>
        )}

        {selectedRecordType === 'log' && (
          <div className="space-y-6">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Status: {record.status}</span>
              </div>
              <div className="text-sm space-y-2">
                <p><span className="text-slate-400">Trigger Event:</span> {record.trigger}</p>
                <p><span className="text-slate-400">Automated Action:</span> {record.action}</p>
                <p><span className="text-slate-400">Dispatch Channel:</span> {record.channel}</p>
                <p><span className="text-slate-400">Recipient:</span> {record.recipient}</p>
                <p><span className="text-slate-400">Execution Time:</span> {record.timestamp}</p>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-serif font-semibold text-amber-300">Payload Details</h3>
              <p className="text-slate-300 text-sm bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                {record.details}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
