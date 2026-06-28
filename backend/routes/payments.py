from flask import Blueprint, jsonify, request
from backend.services.payment_service import PaymentService

payments_bp = Blueprint("payments", __name__)

@payments_bp.route("/process", methods=["POST"])
def process():
    data = request.get_json() or {}
    res = PaymentService.process_payment(
        data.get("bookingId", "book-1"),
        data.get("amount", 1000.0),
        data.get("method", "Credit Card")
    )
    return jsonify({"status": "success", "data": res}), 200
