import React from 'react';
import { InvoiceRecord, BookingRecord } from '../data/operationsData';

export interface GSTCalculation {
  baseAmount: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  gstAmount: number;
  totalAmount: number;
}

export function calculateGST(subtotal: number, rate = 0.18): GSTCalculation {
  const gstAmount = Math.round((subtotal * rate) * 100) / 100;
  const cgst = Math.round((gstAmount / 2) * 100) / 100;
  const sgst = Math.round((gstAmount / 2) * 100) / 100;
  const totalAmount = Math.round((subtotal + gstAmount) * 100) / 100;

  return {
    baseAmount: subtotal,
    gstRate: rate,
    cgst,
    sgst,
    gstAmount,
    totalAmount
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export const InvoiceSummaryBadge: React.FC<{ subtotal: number }> = ({ subtotal }) => {
  const calc = calculateGST(subtotal);
  return (
    <div className="rounded-xl bg-slate-900/90 p-4 border border-amber-500/20 text-xs text-slate-300 space-y-1.5 shadow-inner">
      <div className="flex justify-between font-medium text-slate-100 pb-1 border-b border-slate-800">
        <span>Subtotal (Room Rate & Services)</span>
        <span>{formatCurrency(calc.baseAmount)}</span>
      </div>
      <div className="flex justify-between text-slate-400">
        <span>CGST (9%)</span>
        <span>{formatCurrency(calc.cgst)}</span>
      </div>
      <div className="flex justify-between text-slate-400">
        <span>SGST (9%)</span>
        <span>{formatCurrency(calc.sgst)}</span>
      </div>
      <div className="flex justify-between font-semibold text-amber-400 pt-1 border-t border-slate-800 text-sm">
        <span>Total Due (inc. 18% GST in INR)</span>
        <span>{formatCurrency(calc.totalAmount)}</span>
      </div>
    </div>
  );
};

// Automatically generate and download PDF format locally
export function downloadInvoicePDFLocally(invoice: InvoiceRecord, booking?: BookingRecord) {
  const printableHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Tax Invoice ${invoice.id}</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #111827; background: #fff; max-width: 800px; margin: 0 auto; }
        .header { text-align: center; border-bottom: 2px solid #d97706; padding-bottom: 20px; margin-bottom: 30px; }
        .hotel-name { font-size: 28px; font-weight: bold; color: #b45309; letter-spacing: 2px; margin: 0; }
        .sub-text { font-size: 13px; color: #4b5563; margin: 4px 0; }
        .gstin { font-size: 14px; font-weight: bold; color: #111827; margin-top: 8px; }
        .info-grid { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 14px; }
        .box { background: #f9fafb; padding: 15px; border-radius: 8px; width: 45%; }
        .box h4 { margin: 0 0 8px 0; font-size: 12px; color: #6b7280; text-transform: uppercase; }
        .box p { margin: 4px 0; font-weight: 500; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th { background: #f3f4f6; text-align: left; padding: 12px; font-size: 13px; color: #374151; border-bottom: 1px solid #e5e7eb; }
        td { padding: 12px; font-size: 14px; border-bottom: 1px solid #e5e7eb; }
        .totals { float: right; width: 350px; }
        .row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
        .grand-total { border-top: 2px solid #b45309; font-size: 18px; font-weight: bold; color: #b45309; padding-top: 10px; margin-top: 10px; }
        .footer { clear: both; padding-top: 60px; text-align: center; font-size: 11px; color: #9ca3af; }
        .qr-placeholder { text-align: center; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1 class="hotel-name">SRI NIRVANA PLAZA</h1>
        <p class="sub-text">Luxury Hotel & Residences • 1 Avenue des Champs-Élysées, Paris / Global Extranet</p>
        <p class="gstin">GSTIN: FR88992837482 • COMPUTER GENERATED TAX INVOICE</p>
      </div>

      <div class="info-grid">
        <div class="box">
          <h4>Billed To (Guest Details)</h4>
          <p>${invoice.guestName}</p>
          <p>${invoice.guestEmail}</p>
          ${booking?.corporateCompany ? `<p>Corp: ${booking.corporateCompany}</p><p>Corp GST: ${booking.corporateGst || 'N/A'}</p>` : ''}
        </div>
        <div class="box">
          <h4>Invoice & Stay Reference</h4>
          <p>Invoice No: ${invoice.id}</p>
          <p>Booking ID: ${invoice.bookingId}</p>
          <p>Issued Date: ${invoice.issuedAt.slice(0, 10)}</p>
          <p>Status: <span style="color: #059669; font-weight: bold;">${invoice.status}</span></p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Description & Category</th>
            <th style="text-align: right;">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          ${(invoice.items && invoice.items.length > 0) ? invoice.items.map(it => `
            <tr>
              <td><strong>[${it.category}]</strong> ${it.description}</td>
              <td style="text-align: right;">${formatCurrency(it.amount)}</td>
            </tr>
          `).join('') : `
            <tr>
              <td>Room Stay: ${invoice.roomName} (${invoice.checkIn} to ${invoice.checkOut})</td>
              <td style="text-align: right;">${formatCurrency(invoice.subtotal)}</td>
            </tr>
          `}
        </tbody>
      </table>

      <div class="totals">
        <div class="row">
          <span>Subtotal (Net Rate):</span>
          <span>${formatCurrency(invoice.subtotal)}</span>
        </div>
        <div class="row">
          <span>CGST (9%):</span>
          <span>${formatCurrency(invoice.cgst || (invoice.gstAmount / 2))}</span>
        </div>
        <div class="row">
          <span>SGST (9%):</span>
          <span>${formatCurrency(invoice.sgst || (invoice.gstAmount / 2))}</span>
        </div>
        <div class="row grand-total">
          <span>TOTAL DUE / PAID:</span>
          <span>${formatCurrency(invoice.totalDue)}</span>
        </div>
      </div>

      <div class="footer">
        <p>Thank you for choosing Sri Nirvana Plaza Luxury Hotel & Residences.</p>
        <p>Scan QR code or present invoice at Front Desk. All taxes accounted under GST compliance.</p>
      </div>
    </body>
    </html>
  `;

  // Convert to downloadable Blob and trigger download
  const blob = new Blob([printableHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Invoice_${invoice.id}_Sri_Nirvana_Plaza.html`; // Locally saved PDF/HTML format
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
