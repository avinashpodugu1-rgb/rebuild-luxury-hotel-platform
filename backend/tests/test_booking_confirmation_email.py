import unittest
from backend.services.email_service import EmailService
from backend.services.notification_stub import NotificationStub

class TestBookingConfirmationEmail(unittest.TestCase):
    def setUp(self):
        NotificationStub.DISPATCHED.clear()

    def test_confirmation_email_dispatch(self):
        sample_booking = {
            "id": "book-test-1",
            "guestName": "Count Alexander",
            "guestEmail": "alex@example.com",
            "roomName": "Imperial Penthouse Loft",
            "checkIn": "2026-05-01",
            "checkOut": "2026-05-05",
            "totalAmount": 4900.0
        }
        res = EmailService.send_booking_confirmation(sample_booking)
        self.assertEqual(res["channel"], "email")
        self.assertEqual(res["recipient"], "alex@example.com")
        self.assertIn("book-test-1", res["subject"])
        self.assertEqual(len(NotificationStub.DISPATCHED), 1)

if __name__ == "__main__":
    unittest.main()
