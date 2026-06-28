from flask import Blueprint, jsonify, Response
from backend.services.firestore_client import FirestoreClient
from backend.services.invoice_service import InvoiceService
from backend.services.pdf_service import PDFService

invoices_bp = Blueprint("invoices", __name__)

@invoices_bp.route("", methods=["GET"])
def get_invoices():
    db = FirestoreClient.get_db()
    docs = db.collection("invoices").get()
    return jsonify({"status": "success", "data": [d.to_dict() for d in docs]}), 200

@invoices_bp.route("/generate/<booking_id>", methods=["POST"])
def create_invoice_for_booking(booking_id):
    db = FirestoreClient.get_db()
    booking_doc = db.collection("bookings").document(booking_id).get()
    if not booking_doc.exists:
        return jsonify({"status": "error", "message": "Booking not found"}), 404
    invoice = InvoiceService.generate_invoice(booking_doc.to_dict())
    return jsonify({"status": "success", "data": invoice}), 201

@invoices_bp.route("/<invoice_id>/pdf", methods=["GET"])
def download_invoice_pdf(invoice_id):
    db = FirestoreClient.get_db()
    doc = db.collection("invoices").document(invoice_id).get()
    if not doc.exists:
        return jsonify({"status": "error", "message": "Invoice not found"}), 404
    pdf_bytes = PDFService.generate_invoice_pdf_bytes(doc.to_dict())
    return Response(
        pdf_bytes,
        mimetype="text/plain", # Or application/pdf for binary
        headers={"Content-Disposition": f"attachment; filename=invoice_{invoice_id}.txt"}
    )
