from flask import Blueprint, jsonify, request
from backend.services.google_oauth import GoogleOAuthService

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/google", methods=["POST"])
def google_auth():
    data = request.get_json() or {}
    id_token = data.get("idToken", "mock-token")
    user_info = GoogleOAuthService.verify_token(id_token)
    token = GoogleOAuthService.generate_jwt(user_info)
    return jsonify({
        "status": "success",
        "token": token,
        "user": user_info
    }), 200
