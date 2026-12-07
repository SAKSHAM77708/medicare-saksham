-- MediCare – Smart Hospital & Pharmacy Management System (PostgreSQL Schema)

DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS pharmacy_orders CASCADE;
DROP TABLE IF EXISTS lab_bookings CASCADE;
DROP TABLE IF EXISTS lab_tests CASCADE;
DROP TABLE IF EXISTS prescriptions CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS medicines CASCADE;
DROP TABLE IF EXISTS doctor_profiles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Users (All 4 Roles: ADMIN, DOCTOR, PATIENT, PHARMACIST)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'DOCTOR', 'PATIENT', 'PHARMACIST')),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Doctor Profiles
CREATE TABLE doctor_profiles (
    id SERIAL PRIMARY KEY,
    user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    specialization VARCHAR(100) NOT NULL,
    qualification VARCHAR(150) NOT NULL,
    experience_years INT NOT NULL DEFAULT 1,
    consultation_fee NUMERIC(10, 2) NOT NULL DEFAULT 500.00,
    rating NUMERIC(2, 1) DEFAULT 4.5,
    available_days JSONB NOT NULL DEFAULT '["MON","TUE","WED","THU","FRI"]'::jsonb,
    slot_timings JSONB NOT NULL DEFAULT '["09:30","10:00","10:30","11:00","11:30","14:00","14:30","15:00","15:30","16:00"]'::jsonb,
    bio TEXT
);

-- 3. Appointments
CREATE TABLE appointments (
    id SERIAL PRIMARY KEY,
    patient_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doctor_id INT NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
    appointment_date DATE NOT NULL,
    slot_time VARCHAR(10) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'BOOKED' CHECK (status IN ('BOOKED', 'COMPLETED', 'CANCELLED', 'NO_SHOW')),
    symptoms TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enforce unique non-cancelled appointment slot per doctor & date
CREATE UNIQUE INDEX idx_unique_active_slot
ON appointments (doctor_id, appointment_date, slot_time)
WHERE status <> 'CANCELLED';

-- 4. Prescriptions
CREATE TABLE prescriptions (
    id SERIAL PRIMARY KEY,
    appointment_id INT UNIQUE NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    doctor_id INT NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
    patient_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    diagnosis TEXT NOT NULL,
    medicines_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Medicines Inventory
CREATE TABLE medicines (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    generic_name VARCHAR(150),
    category VARCHAR(80) NOT NULL,
    manufacturer VARCHAR(120),
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    expiry_date DATE NOT NULL,
    requires_prescription BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Pharmacy Orders
CREATE TABLE pharmacy_orders (
    id SERIAL PRIMARY KEY,
    patient_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prescription_id INT REFERENCES prescriptions(id) ON DELETE SET NULL,
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'FULFILLED', 'CANCELLED')),
    delivery_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Order Items
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES pharmacy_orders(id) ON DELETE CASCADE,
    medicine_id INT NOT NULL REFERENCES medicines(id) ON DELETE RESTRICT,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0)
);

-- 8. Lab Tests Catalog
CREATE TABLE lab_tests (
    id SERIAL PRIMARY KEY,
    test_name VARCHAR(150) NOT NULL,
    category VARCHAR(80) NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    turnaround_hours INT NOT NULL DEFAULT 24
);

-- 9. Lab Bookings
CREATE TABLE lab_bookings (
    id SERIAL PRIMARY KEY,
    patient_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lab_test_id INT NOT NULL REFERENCES lab_tests(id) ON DELETE RESTRICT,
    booking_date DATE NOT NULL,
    slot_time VARCHAR(10) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'BOOKED' CHECK (status IN ('BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY', 'CANCELLED')),
    report_summary TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);