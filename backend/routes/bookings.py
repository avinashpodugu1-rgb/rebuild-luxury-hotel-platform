import uuid
import datetime
from flask import Blueprint, jsonify, request
from backend.services.firestore_client import FirestoreClient
from backend.services.gst_service import GSTService
from backend.services.notification_service import NotificationService
from backend.services.automation_service import AutomationService
from backend.services.date_utils import DateUtils

bookings_bp = Blueprint("bookings", __name__)

@bookings_bp.route("", methods=["GET"])
def get_bookings():
    db = FirestoreClient.get_db()
    docs = db.collection("bookings").get()
    return jsonify({"status": "success", "data": [d.to_dict() for d in docs]}), 200

@bookings_bp.route("", methods=["POST"])
def create_booking():
    data = request.get_json() or {}
    room_id = data.get("roomId")
    check_in = data.get("checkIn")
    check_out = data.get("checkOut")
    guest_name = data.get("guestName", "Valued Guest")
    guest_email = data.get("guestEmail", "guest@example.com")
    
    if not room_id or not check_in or not check_out:
        return jsonify({"status": "error", "message": "Missing required booking details"}), 400
        
    db = FirestoreClient.get_db()
    room_doc = db.collection("rooms").document(room_id).get()
    if not room_doc.exists:
        return jsonify({"status": "error", "message": "Room not found"}), 404
        
    room = room_doc.to_dict()
    nights = DateUtils.calculate_nights(check_in, check_out)
    subtotal = float(room.get("pricePerNight", 500)) * nights
    gst_calc = GSTService.calculate_gst(subtotal)
    
    booking_id = f"book-{uuid.uuid4().hex[:6]}"
    booking_data = {
        "id": booking_id,
        "roomId": room_id,
        "roomName": room.get("name"),
        "guestName": guest_name,
        "guestEmail": guest_email,
        "checkIn": check_in,
        "checkOut": check_out,
        "nights": nights,
        "subtotal": gst_calc["base_amount"],
        "gstAmount": gst_calc["gst_amount"],
        "totalAmount": gst_calc["total_amount"],
        "status": "Confirmed",
        "paymentStatus": data.get("paymentStatus", "Paid"),
        "specialRequests": data.get("specialRequests", ""),
        "createdAt": datetime.datetime.now(datetime.timezone.utc).isoformat()
    }
    
    db.collection("bookings").document(booking_id).set(booking_data)
    
    # Trigger automation & notifications
    NotificationService.notify_guest(booking_data, "confirmation")
    AutomationService.trigger_post_booking_automation(booking_data)
    
    return jsonify({"status": "success", "data": booking_data}), 201
