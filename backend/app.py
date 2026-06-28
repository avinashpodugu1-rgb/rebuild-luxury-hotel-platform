import os
from flask import Flask, jsonify
from flask_cors import CORS
from backend.config import Config

# Import blueprints
from backend.routes.admin import admin_bp
from backend.routes.analytics import analytics_bp
from backend.routes.auth import auth_bp
from backend.routes.automation import automation_bp
from backend.routes.bookings import bookings_bp
from backend.routes.guests import guests_bp
from backend.routes.invoices import invoices_bp
from backend.routes.notifications import notifications_bp
from backend.routes.operations import operations_bp
from backend.routes.payments import payments_bp
from backend.routes.reviews import reviews_bp
from backend.routes.rooms import rooms_bp
from backend.routes.wishlist import wishlist_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    # Register blueprints under /api or /api/v1
    prefix = "/api"
    app.register_blueprint(admin_bp, url_prefix=f"{prefix}/admin")
    app.register_blueprint(analytics_bp, url_prefix=f"{prefix}/analytics")
    app.register_blueprint(auth_bp, url_prefix=f"{prefix}/auth")
    app.register_blueprint(automation_bp, url_prefix=f"{prefix}/automation")
    app.register_blueprint(bookings_bp, url_prefix=f"{prefix}/bookings")
    app.register_blueprint(guests_bp, url_prefix=f"{prefix}/guests")
    app.register_blueprint(invoices_bp, url_prefix=f"{prefix}/invoices")
    app.register_blueprint(notifications_bp, url_prefix=f"{prefix}/notifications")
    app.register_blueprint(operations_bp, url_prefix=f"{prefix}/operations")
    app.register_blueprint(payments_bp, url_prefix=f"{prefix}/payments")
    app.register_blueprint(reviews_bp, url_prefix=f"{prefix}/reviews")
    app.register_blueprint(rooms_bp, url_prefix=f"{prefix}/rooms")
    app.register_blueprint(wishlist_bp, url_prefix=f"{prefix}/wishlist")

    @app.route("/")
    def health():
        return jsonify({
            "service": "Sri Nirvana Plaza Backend API",
            "status": "Online",
            "version": "1.0.0"
        })

    return app

app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=Config.PORT, debug=Config.DEBUG)
