-- L'Étoile Royal Luxury Hotel SQL Schema (Optional Relational Mirror / Reference)
CREATE TABLE IF NOT EXISTS guests (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    email VARCHAR(128) UNIQUE NOT NULL,
    phone VARCHAR(32),
    vip_status BOOLEAN DEFAULT FALSE,
    loyalty_points INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rooms (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    type VARCHAR(64) NOT NULL,
    price_per_night DECIMAL(10, 2) NOT NULL,
    capacity INT NOT NULL,
    size_sqm INT NOT NULL,
    status VARCHAR(32) DEFAULT 'Available',
    floor INT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(64) PRIMARY KEY,
    guest_id VARCHAR(64) REFERENCES guests(id),
    room_id VARCHAR(64) REFERENCES rooms(id),
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    gst_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(32) DEFAULT 'Confirmed',
    special_requests TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
    id VARCHAR(64) PRIMARY KEY,
    booking_id VARCHAR(64) REFERENCES bookings(id),
    invoice_number VARCHAR(64) UNIQUE NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    gst_rate DECIMAL(5, 4) DEFAULT 0.18,
    gst_amount DECIMAL(10, 2) NOT NULL,
    total_due DECIMAL(10, 2) NOT NULL,
    payment_status VARCHAR(32) DEFAULT 'Pending',
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
