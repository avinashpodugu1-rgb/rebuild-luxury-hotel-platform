from .notification_stub import NotificationStub

class PushService:
    @staticmethod
    def send_push(user_id, title, body):
        return NotificationStub.dispatch("push", user_id, title, body)
