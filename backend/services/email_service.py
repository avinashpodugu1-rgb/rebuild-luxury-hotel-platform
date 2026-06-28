from .notification_stub import NotificationStub

class EmailService:
    @staticmethod
    def send_email(to_email, subject, html_content):
        return NotificationStub.dispatch("email", to_email, subject, html_content)

    @staticmethod
    def send_booking_confirmation(booking):
        subject = f"Sri Nirvana Plaza | Booking Confirmation #{booking.get('id')}"
        body = f"<p>Dear {booking.get('guestName')},</p><p>We are delighted to confirm your reservation for <strong>{booking.get('roomName')}</strong> from {booking.get('checkIn')} to {booking.get('checkOut')}. Total Amount: ₹{booking.get('totalAmount'):,.0f}.</p><p>Warmest regards,<br>The Sri Nirvana Plaza Concierge</p>"
        return EmailService.send_email(booking.get("guestEmail"), subject, body)
