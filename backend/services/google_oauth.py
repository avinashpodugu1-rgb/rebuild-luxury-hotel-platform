import datetime
import jwt
from backend.config import Config

class GoogleOAuthService:
    @staticmethod
    def verify_token(id_token):
        # Mock verification for testing & dev without live Google credentials
        return {
            "sub": "google-oauth-1029384",
            "email": "victoria@kensington.co.uk",
            "name": "Lady Victoria Kensington",
            "picture": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
        }

    @staticmethod
    def generate_jwt(user_data):
        payload = {
            "sub": user_data.get("sub"),
            "email": user_data.get("email"),
            "name": user_data.get("name"),
            "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=7)
        }
        return jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")
