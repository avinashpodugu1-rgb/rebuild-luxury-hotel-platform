from flask import Blueprint, jsonify
from backend.services.firestore_client import FirestoreClient

automation_bp = Blueprint("automation", __name__)

@automation_bp.route("/logs", methods=["GET"])
def get_logs():
    db = FirestoreClient.get_db()
    logs = [d.to_dict() for d in db.collection("automation_logs").get()]
    return jsonify({"status": "success", "count": len(logs), "data": logs}), 200
