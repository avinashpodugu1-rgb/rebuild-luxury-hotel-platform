from .notification_stub import NotificationStub

class SMSService:
    @staticmethod
    def send_sms(phone_number, message):
        if not phone_number:
            return None
        return NotificationStub.dispatch("sms", phone_number, "SMS Alert", message)
