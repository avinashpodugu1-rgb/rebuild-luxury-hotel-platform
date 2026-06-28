from flask import Blueprint, jsonify
from backend.controllers.analytics_controller import AnalyticsController

analytics_bp = Blueprint("analytics", __name__)

@analytics_bp.route("/summary", methods=["GET"])
def get_summary():
    return jsonify({"status": "success", "data": AnalyticsController.get_executive_summary()}), 200
