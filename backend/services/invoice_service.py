import uuid
import datetime
from .gst_service import GSTService
from .firestore_client import FirestoreClient

class InvoiceService:
    @staticmethod
    def generate_invoice(booking):
        subtotal = float(booking.get("subtotal", booking.get("totalAmount", 1000)))
        gst_data = GSTService.calculate_gst(subtotal)
        invoice_id = f"INV-{datetime.datetime.now().strftime('%Y%m')}-{uuid.uuid4().hex[:6].upper()}"
        invoice_record = {
            "id": invoice_id,
            "bookingId": booking.get("id"),
            "guestName": booking.get("guestName", "Valued Guest"),
            "guestEmail": booking.get("guestEmail", "guest@example.com"),
            "roomName": booking.get("roomName", "Luxury Room"),
            "checkIn": booking.get("checkIn"),
            "checkOut": booking.get("checkOut"),
            "subtotal": gst_data["base_amount"],
            "gstRate": gst_data["gst_rate"],
            "cgst": gst_data["cgst"],
            "sgst": gst_data["sgst"],
            "gstAmount": gst_data["gst_amount"],
            "totalDue": gst_data["total_amount"],
            "status": "Paid",
            "issuedAt": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }
        db = FirestoreClient.get_db()
        db.collection("invoices").document(invoice_id).set(invoice_record)
        return invoice_record
