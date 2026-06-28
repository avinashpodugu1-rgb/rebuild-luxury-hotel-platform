from flask import Blueprint, jsonify, request
from backend.services.firestore_client import FirestoreClient
import uuid
import datetime

reviews_bp = Blueprint("reviews", __name__)

@reviews_bp.route("", methods=["GET"])
def get_reviews():
    db = FirestoreClient.get_db()
    docs = db.collection("reviews").get()
    return jsonify({"status": "success", "data": [d.to_dict() for d in docs]}), 200

@reviews_bp.route("", methods=["POST"])
def add_review():
    data = request.get_json() or {}
    rev_id = f"rev-{uuid.uuid4().hex[:6]}"
    review = {
        "id": rev_id,
        "guestName": data.get("guestName", "Guest"),
        "rating": int(data.get("rating", 5)),
        "title": data.get("title", "Wonderful stay"),
        "comment": data.get("comment", ""),
        "createdAt": datetime.datetime.now(datetime.timezone.utc).isoformat()
    }
    db = FirestoreClient.get_db()
    db.collection("reviews").document(rev_id).set(review)
    return jsonify({"status": "success", "data": review}), 201
