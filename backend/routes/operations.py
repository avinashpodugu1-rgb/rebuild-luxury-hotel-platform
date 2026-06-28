from flask import Blueprint, jsonify, request
import datetime
import uuid

operations_bp = Blueprint("operations", __name__)

@operations_bp.route("/housekeeping", methods=["GET"])
def get_housekeeping():
    tasks = [
        {"id": "hk-1", "roomId": "room-101", "roomName": "The Royal Grand Suite", "status": "Inspected", "assignedTo": "Maria L.", "priority": "High"},
        {"id": "hk-2", "roomId": "room-102", "roomName": "Imperial Penthouse Loft", "status": "Cleaning", "assignedTo": "Jean P.", "priority": "Normal"},
        {"id": "hk-3", "roomId": "room-103", "roomName": "Elysian Deluxe Ocean Sanctuary", "status": "Ready", "assignedTo": "Claire D.", "priority": "Low"}
    ]
    return jsonify({"status": "success", "data": tasks}), 200

@operations_bp.route("/room-service", methods=["GET", "POST"])
def room_service():
    if request.method == "POST":
        data = request.get_json() or {}
        order = {
            "id": f"RSO-{uuid.uuid4().hex[:6].upper()}",
            "bookingId": data.get("bookingId"),
            "items": data.get("items", []),
            "totalAmount": data.get("totalAmount", 0),
            "status": "Delivered",
            "createdAt": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }
        return jsonify({"status": "success", "data": order}), 201
    
    orders = [
        {"id": "RSO-8821", "roomName": "The Royal Grand Suite", "totalAmount": 810, "status": "Delivered"}
    ]
    return jsonify({"status": "success", "data": orders}), 200

@operations_bp.route("/maintenance", methods=["GET", "POST"])
def maintenance():
    tickets = [
        {"id": "MT-401", "roomName": "Verdant Garden Pavilion Villa", "category": "AC Repair", "status": "In Progress", "priority": "High"}
    ]
    return jsonify({"status": "success", "data": tickets}), 200

@operations_bp.route("/staff", methods=["GET"])
def staff():
    staff_list = [
        {"id": "staff-1", "name": "Jean-Luc Picard", "role": "Manager", "shift": "Morning"}
    ]
    return jsonify({"status": "success", "data": staff_list}), 200
