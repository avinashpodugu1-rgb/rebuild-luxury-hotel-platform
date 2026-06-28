from flask import Blueprint, jsonify, request
from backend.services.firestore_client import FirestoreClient

wishlist_bp = Blueprint("wishlist", __name__)

@wishlist_bp.route("", methods=["GET"])
def get_wishlist():
    db = FirestoreClient.get_db()
    docs = db.collection("wishlists").get()
    return jsonify({"status": "success", "data": [d.to_dict() for d in docs]}), 200
