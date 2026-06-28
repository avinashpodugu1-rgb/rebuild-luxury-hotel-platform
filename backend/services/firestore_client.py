import os
from backend.config import Config
from .mock_firestore import MockFirestore

try:
    import firebase_admin
    from firebase_admin import credentials, firestore
except ImportError:
    firebase_admin = None
    firestore = None

class FirestoreClient:
    _instance = None

    @classmethod
    def get_db(cls):
        if cls._instance is None:
            if Config.USE_MOCK_FIRESTORE or firebase_admin is None:
                cls._instance = MockFirestore()
            else:
                if not firebase_admin._apps:
                    if os.path.exists(Config.FIREBASE_CREDENTIALS_PATH):
                        cred = credentials.Certificate(Config.FIREBASE_CREDENTIALS_PATH)
                        firebase_admin.initialize_app(cred)
                    else:
                        firebase_admin.initialize_app()
                cls._instance = firestore.client()
        return cls._instance
