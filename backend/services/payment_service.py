import uuid
import datetime

class PaymentService:
    @staticmethod
    def process_payment(booking_id, amount, payment_method="Credit Card", card_last4="4242"):
        payment_id = f"pay-{uuid.uuid4().hex[:8]}"
        return {
            "paymentId": payment_id,
            "bookingId": booking_id,
            "amount": float(amount),
            "currency": "USD",
            "method": payment_method,
            "cardLast4": card_last4,
            "status": "Successful",
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }
