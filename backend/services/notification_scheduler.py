import datetime
from .notification_service import NotificationService
from .firestore_client import FirestoreClient

class NotificationScheduler:
    """Schedules and executes automated guest notifications."""
    
    @classmethod
    def check_upcoming_checkins(cls):
        """Simulates automated scheduled scans for bookings 24 hours before check-in."""
        db = FirestoreClient.get_db()
        bookings = [doc.to_dict() for doc in db.collection("bookings").get()]
        tomorrow = (datetime.date.today() + datetime.timedelta(days=1)).isoformat()
        notified = []
        for b in bookings:
            if b.get("checkIn") == tomorrow and b.get("status") == "Confirmed":
                NotificationService.notify_guest(b, "reminder")
                notified.append(b.get("id"))
        return notified
