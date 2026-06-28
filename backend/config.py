import os

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "default-secret-enterprise-key-2026")
    FLASK_ENV = os.environ.get("FLASK_ENV", "development")
    DEBUG = FLASK_ENV == "development"
    PORT = int(os.environ.get("PORT", 5000))
    
    # Firebase / Firestore
    FIREBASE_PROJECT_ID = os.environ.get("FIREBASE_PROJECT_ID", "luxury-hotel-platform")
    FIREBASE_CREDENTIALS_PATH = os.environ.get("FIREBASE_CREDENTIALS_PATH", "./firebase_credentials.json")
    USE_MOCK_FIRESTORE = os.environ.get("USE_MOCK_FIRESTORE", "true").lower() == "true"
    
    # Google OAuth
    GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "mock-google-client-id.apps.googleusercontent.com")
    
    # Notification Services
    SENDGRID_API_KEY = os.environ.get("SENDGRID_API_KEY", "")
    TWILIO_ACCOUNT_SID = os.environ.get("TWILIO_ACCOUNT_SID", "")
    TWILIO_AUTH_TOKEN = os.environ.get("TWILIO_AUTH_TOKEN", "")
    TWILIO_PHONE_NUMBER = os.environ.get("TWILIO_PHONE_NUMBER", "+18005550199")
    
    # Billing & GST
    GST_DEFAULT_RATE = float(os.environ.get("GST_DEFAULT_RATE", 0.18))
    CURRENCY_SYMBOL = "₹"
    HOTEL_NAME = "Sri Nirvana Plaza Luxury Hotel & Residences"
    HOTEL_ADDRESS = "1 Avenue des Champs-Élysées, 75008 Paris, France"
    HOTEL_GSTIN = "FR88992837482"
