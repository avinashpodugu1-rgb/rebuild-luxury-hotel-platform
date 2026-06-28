import datetime

class NotificationStub:
    """Mock notification dispatcher that logs messages in memory."""
    DISPATCHED = []

    @classmethod
    def dispatch(cls, channel, recipient, subject, body):
        payload = {
            "channel": channel,
            "recipient": recipient,
            "subject": subject,
            "body": body,
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }
        cls.DISPATCHED.append(payload)
        print(f"[{channel.upper()}] To: {recipient} | Subject: {subject} | Body: {body}")
        return payload
