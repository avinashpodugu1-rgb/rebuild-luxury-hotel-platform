from flask import Blueprint, jsonify, request
from backend.services.firestore_client import FirestoreClient

rooms_bp = Blueprint("rooms", __name__)

@rooms_bp.route("", methods=["GET"])
def get_rooms():
    db = FirestoreClient.get_db()
    room_type = request.args.get("type")
    if room_type:
        docs = db.collection("rooms").where("type", "==", room_type).get()
    else:
        docs = db.collection("rooms").get()
    rooms = [doc.to_dict() for doc in docs]
    return jsonify({"status": "success", "count": len(rooms), "data": rooms}), 200

@rooms_bp.route("/<room_id>", methods=["GET"])
def get_room(room_id):
    db = FirestoreClient.get_db()
    doc = db.collection("rooms").document(room_id).get()
    if not doc.exists:
        return jsonify({"status": "error", "message": "Room not found"}), 404
    return jsonify({"status": "success", "data": doc.to_dict()}), 200
