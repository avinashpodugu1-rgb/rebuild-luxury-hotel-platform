import io

class PDFService:
    @staticmethod
    def generate_invoice_pdf_bytes(invoice_dict):
        """Generates a PDF or mock PDF byte buffer representing the GST invoice."""
        output = io.BytesIO()
        text = f"""
        ===========================================================
        SRI NIRVANA PLAZA LUXURY HOTEL & RESIDENCES
        1 Avenue des Champs-Élysées, Paris / Global Extranet
        GSTIN: FR88992837482
        ===========================================================
        TAX INVOICE: {invoice_dict.get('id')}
        Issued At: {invoice_dict.get('issuedAt')}
        -----------------------------------------------------------
        Guest Name: {invoice_dict.get('guestName')}
        Room: {invoice_dict.get('roomName')}
        Check-in: {invoice_dict.get('checkIn')} | Check-out: {invoice_dict.get('checkOut')}
        -----------------------------------------------------------
        Subtotal:           ₹{invoice_dict.get('subtotal', 0):,.0f}
        CGST (9%):          ₹{invoice_dict.get('cgst', 0):,.0f}
        SGST (9%):          ₹{invoice_dict.get('sgst', 0):,.0f}
        Total GST (18%):    ₹{invoice_dict.get('gstAmount', 0):,.0f}
        -----------------------------------------------------------
        TOTAL DUE / PAID:   ₹{invoice_dict.get('totalDue', 0):,.0f}
        ===========================================================
        Thank you for choosing Sri Nirvana Plaza.
        """
        output.write(text.encode('utf-8'))
        output.seek(0)
        return output.getvalue()
