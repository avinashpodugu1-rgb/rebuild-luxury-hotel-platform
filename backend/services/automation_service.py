import datetime
from .firestore_client import FirestoreClient
from .email_service import EmailService

class AutomationService:
    @staticmethod
    def trigger_post_booking_automation(booking):
        db = FirestoreClient.get_db()
        log_entry = {
            "id": f"auto-{booking.get('id')}",
            "bookingId": booking.get("id"),
            "action": "VIP_CONCIERGE_ASSIGNED",
            "status": "Success",
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }
        db.collection("automation_logs").document(log_entry["id"]).set(log_entry)
        
        # Notify concierge team
        EmailService.send_email(
            "concierge@srinirvanaplaza.com",
            f"VIP Guest Arrival Alert: {booking.get('guestName')}",
            f"Guest booked room {booking.get('roomName')}."
        )
        return log_entry
