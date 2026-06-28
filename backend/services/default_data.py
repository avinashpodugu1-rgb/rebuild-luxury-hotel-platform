"""Default mock dataset for local execution without live Firebase connection."""

DEFAULT_ROOMS = [
    {
        "id": "room-101",
        "name": "The Royal Grand Suite",
        "type": "Presidential Suite",
        "pricePerNight": 1250.0,
        "capacity": 4,
        "sizeSqm": 145,
        "rating": 4.98,
        "reviewCount": 128,
        "amenities": ["Private Butler", "Panoramic Ocean View", "Jacuzzi", "King Bed", "High-speed Wi-Fi", "Espresso Bar", "Marble Bathroom"],
        "description": "Our flagship Presidential Suite offering unmatched luxury, 180-degree ocean views, bespoke furnishings, and dedicated 24/7 VIP concierge service.",
        "imageUrl": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
        "status": "Available",
        "floor": 12
    },
    {
        "id": "room-102",
        "name": "Imperial Penthouse Loft",
        "type": "Penthouse",
        "pricePerNight": 980.0,
        "capacity": 3,
        "sizeSqm": 110,
        "rating": 4.95,
        "reviewCount": 94,
        "amenities": ["Private Terrace", "Plunge Pool", "King Bed", "Smart Climate Control", "Bose Sound System", "Walk-in Closet"],
        "description": "Perched on the top floor, this loft combines contemporary sophistication with private outdoor lounging and plunge pool serenity.",
        "imageUrl": "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
        "status": "Available",
        "floor": 14
    },
    {
        "id": "room-103",
        "name": "Elysian Deluxe Ocean Sanctuary",
        "type": "Deluxe Suite",
        "pricePerNight": 650.0,
        "capacity": 2,
        "sizeSqm": 75,
        "rating": 4.91,
        "reviewCount": 210,
        "amenities": ["Ocean Balcony", "Rain Shower", "King Bed", "Mini Bar", "Work Desk", "Luxury Bathrobes"],
        "description": "An intimate sanctuary designed for relaxation, featuring soothing oceanic hues, premium Egyptian cotton bedding, and private sunset veranda.",
        "imageUrl": "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
        "status": "Available",
        "floor": 8
    },
    {
        "id": "room-104",
        "name": "Verdant Garden Pavilion",
        "type": "Villa Suite",
        "pricePerNight": 520.0,
        "capacity": 2,
        "sizeSqm": 68,
        "rating": 4.88,
        "reviewCount": 165,
        "amenities": ["Direct Garden Access", "Outdoor Shower", "Queen Bed", "Organic Teas", "Yoga Mats"],
        "description": "Surrounded by lush botanical gardens, this quiet retreat connects guests with nature while maintaining uncompromising five-star comfort.",
        "imageUrl": "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80",
        "status": "Available",
        "floor": 1
    }
]

DEFAULT_GUESTS = [
    {
        "id": "guest-1",
        "name": "Lady Victoria Kensington",
        "email": "victoria@kensington.co.uk",
        "phone": "+44 20 7946 0912",
        "vipStatus": True,
        "loyaltyPoints": 12500,
        "totalSpent": 28400.0,
        "preferredRoomType": "Presidential Suite",
        "specialPreferences": ["Feather-free pillows", "Chilled Champagne on arrival", "Private security escort"]
    },
    {
        "id": "guest-2",
        "name": "Count Alexander Von Stern",
        "email": "alexander.stern@wealth.ch",
        "phone": "+41 44 668 1800",
        "vipStatus": True,
        "loyaltyPoints": 8400,
        "totalSpent": 19200.0,
        "preferredRoomType": "Penthouse",
        "specialPreferences": ["Late checkout 4PM", "Sparkling water San Pellegrino"]
    }
]

DEFAULT_BOOKINGS = [
    {
        "id": "book-9001",
        "guestId": "guest-1",
        "guestName": "Lady Victoria Kensington",
        "guestEmail": "victoria@kensington.co.uk",
        "roomId": "room-101",
        "roomName": "The Royal Grand Suite",
        "checkIn": "2026-04-10",
        "checkOut": "2026-04-14",
        "nights": 4,
        "subtotal": 5000.0,
        "gstAmount": 900.0,
        "totalAmount": 5900.0,
        "status": "Confirmed",
        "paymentStatus": "Paid",
        "specialRequests": "Chilled Vintage Dom Pérignon upon check-in.",
        "createdAt": "2026-03-28T14:20:00Z"
    }
]
