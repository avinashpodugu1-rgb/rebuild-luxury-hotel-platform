from flask import Blueprint, jsonify, request
from backend.services.firestore_client import FirestoreClient

guests_bp = Blueprint("guests", __name__)

@guests_bp.route("", methods=["GET"])
def get_guests():
    db = FirestoreClient.get_db()
    docs = db.collection("guests").get()
    return jsonify({"status": "success", "data": [d.to_dict() for d in docs]}), 200

@guests_bp.route("/<guest_id>", methods=["GET"])
def get_guest(guest_id):
    db = FirestoreClient.get_db()
    doc = db.collection("guests").document(guest_id).get()
    if not doc.exists:
        return jsonify({"status": "error", "message": "Guest not found"}), 404
    return jsonify({"status": "success", "data": doc.to_dict()}), 200
