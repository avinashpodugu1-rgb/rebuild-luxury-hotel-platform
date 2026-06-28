-- Initial Seed Data for L'Étoile Royal
INSERT INTO rooms (id, name, type, price_per_night, capacity, size_sqm, status, floor) VALUES
('room-101', 'The Royal Grand Suite', 'Presidential Suite', 1250.00, 4, 145, 'Available', 12),
('room-102', 'Imperial Penthouse Loft', 'Penthouse', 980.00, 3, 110, 'Available', 14),
('room-103', 'Elysian Deluxe Ocean Sanctuary', 'Deluxe Suite', 650.00, 2, 75, 'Available', 8),
('room-104', 'Verdant Garden Pavilion', 'Villa Suite', 520.00, 2, 68, 'Available', 1);

INSERT INTO guests (id, name, email, phone, vip_status, loyalty_points) VALUES
('guest-1', 'Lady Victoria Kensington', 'victoria@kensington.co.uk', '+44 20 7946 0912', TRUE, 12500),
('guest-2', 'Count Alexander Von Stern', 'alexander.stern@wealth.ch', '+41 44 668 1800', TRUE, 8400),
('guest-3', 'Elena Rostova', 'elena.r@ballet.ru', '+33 1 42 68 55 00', FALSE, 2100);
