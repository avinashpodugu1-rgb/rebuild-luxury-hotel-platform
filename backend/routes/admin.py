from flask import Blueprint, jsonify
from backend.config import Config

admin_bp = Blueprint("admin", __name__)

@admin_bp.route("/system-health", methods=["GET"])
def get_system_health():
    return jsonify({
        "status": "healthy",
        "mockFirestore": Config.USE_MOCK_FIRESTORE,
        "environment": Config.FLASK_ENV,
        "gstRate": Config.GST_DEFAULT_RATE,
        "activeServices": ["AutomationEngine", "GSTCalculator", "NotificationDispatcher", "PDFEngine"]
    }), 200
