from flask import Blueprint, jsonify
from backend.services.notification_scheduler import NotificationScheduler
from backend.services.notification_stub import NotificationStub

notifications_bp = Blueprint("notifications", __name__)

@notifications_bp.route("/run-scheduler", methods=["POST"])
def run_scheduler():
    notified = NotificationScheduler.check_upcoming_checkins()
    return jsonify({"status": "success", "notifiedBookings": notified}), 200

@notifications_bp.route("/dispatched", methods=["GET"])
def get_dispatched():
    return jsonify({"status": "success", "data": NotificationStub.DISPATCHED}), 200
