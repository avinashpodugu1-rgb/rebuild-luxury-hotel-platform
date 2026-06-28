from .email_service import EmailService
from .sms_service import SMSService
from .push_service import PushService

class NotificationService:
    @staticmethod
    def notify_guest(booking, event_type="confirmation"):
        results = {}
        if event_type == "confirmation":
            results["email"] = EmailService.send_booking_confirmation(booking)
            results["sms"] = SMSService.send_sms(
                booking.get("guestPhone", "+91 98765 43210"),
                f"Sri Nirvana Plaza: Your reservation #{booking.get('id')} is confirmed for {booking.get('checkIn')}."
            )
            results["push"] = PushService.send_push(
                booking.get("guestId"),
                "Reservation Confirmed",
                f"We look forward to welcoming you on {booking.get('checkIn')}."
            )
        return results
