-- MediCare – Smart Hospital & Pharmacy Management System (Seed Data)
-- Demo Password for all accounts: Password@123 (bcrypt hash below)

-- 1. Users (13 users across all 4 roles including required demo logins)
INSERT INTO users (full_name, email, password_hash, role, phone) VALUES
('System Admin', 'admin@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'ADMIN', '9810000001'),
('Dr. Arvind Rao', 'dr.rao@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'DOCTOR', '9810000002'),
('Dr. Meera Nair', 'dr.nair@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'DOCTOR', '9810000003'),
('Dr. Vikram Sethi', 'dr.sethi@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'DOCTOR', '9810000004'),
('Dr. Ananya Kulkarni', 'dr.kulkarni@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'DOCTOR', '9810000005'),
('Dr. Kabir Malhotra', 'dr.malhotra@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'DOCTOR', '9810000006'),
('Priya Sharma', 'priya@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'PATIENT', '9810000007'),
('Rohan Verma', 'rohan@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'PATIENT', '9810000008'),
('Neha Gupta', 'neha@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'PATIENT', '9810000009'),
('Amitabh Joshi', 'amitabh@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'PATIENT', '9810000010'),
('Simran Kaur', 'simran@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'PATIENT', '9810000011'),
('Lead Pharmacist', 'pharma@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'PHARMACIST', '9810000012'),
('Suresh Menon', 'suresh.pharma@medicare.in', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'PHARMACIST', '9810000013');

-- 2. Doctor Profiles (5 Doctors across specializations)
INSERT INTO doctor_profiles (user_id, specialization, qualification, experience_years, consultation_fee, rating, available_days, bio) VALUES
(2, 'Cardiology', 'MD, DM (Cardiology) - AIIMS Delhi', 14, 900.00, 4.9, '["MON","TUE","WED","THU","FRI","SAT"]', 'Senior Interventional Cardiologist specializing in preventive heart care and hypertension.'),
(3, 'Dermatology', 'MD (Dermatology) - PGIMER', 9, 650.00, 4.7, '["MON","WED","FRI","SAT"]', 'Clinical and cosmetic dermatologist treating acne, eczema, and chronic skin conditions.'),
(4, 'Orthopedics', 'MS (Orthopedics) - CMC Vellore', 12, 800.00, 4.8, '["TUE","THU","SAT"]', 'Joint replacement and sports injury specialist.'),
(5, 'General Medicine', 'MBBS, MD (Internal Medicine)', 11, 500.00, 4.6, '["MON","TUE","WED","THU","FRI","SAT"]', 'Primary care physician for fever, diabetes management, thyroid, and routine checkups.'),
(6, 'Pediatrics', 'MD (Pediatrics) - MAMC', 8, 600.00, 4.8, '["MON","TUE","THU","FRI"]', 'Child health, immunization, and adolescent wellness specialist.');

-- 3. Medicines (16 medicines, including low-stock < 10 and out-of-stock = 0)
INSERT INTO medicines (name, generic_name, category, manufacturer, price, stock_quantity, expiry_date, requires_prescription) VALUES
('Dolo 650mg', 'Paracetamol', 'Analgesic', 'Micro Labs', 32.00, 140, '2028-06-30', FALSE),
('Augmentin 625 Duo', 'Amoxicillin + Clavulanic Acid', 'Antibiotic', 'GSK', 205.00, 45, '2027-11-15', TRUE),
('Pan-D Capsule', 'Pantoprazole + Domperidone', 'Gastrointestinal', 'Alkem', 190.00, 60, '2027-09-20', TRUE),
('Atorva 10mg', 'Atorvastatin', 'Cardiac', 'Zydus', 115.00, 80, '2028-01-10', TRUE),
('Telma 40mg', 'Telmisartan', 'Cardiac', 'Glenmark', 220.00, 55, '2028-03-25', TRUE),
('Cetirizine 10mg', 'Cetirizine Hydrochloride', 'Anti-allergic', 'Cipla', 25.00, 200, '2028-08-12', FALSE),
('Azithral 500mg', 'Azithromycin', 'Antibiotic', 'Alembic', 132.00, 6, '2027-07-19', TRUE),
('Shelcal 500mg', 'Calcium + Vitamin D3', 'Supplements', 'Torrent', 138.00, 95, '2028-05-01', FALSE),
('Glycomet-GP 1', 'Glimepiride + Metformin', 'Antidiabetic', 'USV', 148.00, 40, '2027-12-31', TRUE),
('Montair LC', 'Montelukast + Levocetirizine', 'Respiratory', 'Cipla', 210.00, 35, '2028-02-14', TRUE),
('Volini Gel 30g', 'Diclofenac Diethylamine', 'Pain Relief', 'Sun Pharma', 130.00, 50, '2027-10-30', FALSE),
('Allegra 120mg', 'Fexofenadine', 'Anti-allergic', 'Sanofi', 218.00, 0, '2027-08-22', FALSE),
('Limcee 500mg', 'Vitamin C', 'Supplements', 'Abbott', 24.00, 180, '2028-09-15', FALSE),
('Ecosprin 75mg', 'Aspirin', 'Cardiac', 'USV', 12.00, 120, '2028-04-18', TRUE),
('Becosules Z', 'B-Complex + Zinc', 'Supplements', 'Pfizer', 54.00, 8, '2027-06-30', FALSE),
('Betadine Ointment 20g', 'Povidone-Iodine', 'Antiseptic', 'Win-Medicare', 125.00, 65, '2028-11-05', FALSE);

-- 4. Appointments (11 appointments across statuses: COMPLETED, BOOKED, CANCELLED)
INSERT INTO appointments (patient_id, doctor_id, appointment_date, slot_time, status, symptoms, notes) VALUES
(7, 1, CURRENT_DATE - INTERVAL '5 days', '10:00', 'COMPLETED', 'Mild chest discomfort and fatigue', 'ECG normal; advised lipid profile and low-sodium diet.'),
(7, 4, CURRENT_DATE - INTERVAL '2 days', '11:00', 'COMPLETED', 'Seasonal fever and throat irritation', 'Viral pharyngitis; prescribed antipyretics and hydration.'),
(8, 2, CURRENT_DATE - INTERVAL '4 days', '14:30', 'COMPLETED', 'Dry skin rash on forearms', 'Mild contact dermatitis; prescribed topical care.'),
(9, 3, CURRENT_DATE - INTERVAL '3 days', '10:30', 'COMPLETED', 'Lower back stiffness after running', 'Lumbar muscle strain; advised rest and physiotherapy.'),
(7, 1, CURRENT_DATE, '10:30', 'BOOKED', 'Follow-up blood pressure check', NULL),
(8, 4, CURRENT_DATE, '11:30', 'BOOKED', 'Persistent cough for 4 days', NULL),
(10, 1, CURRENT_DATE, '15:00', 'BOOKED', 'Routine cardiac evaluation', NULL),
(11, 5, CURRENT_DATE, '16:00', 'BOOKED', 'Pediatric nutrition consultation', NULL),
(9, 4, CURRENT_DATE + INTERVAL '1 day', '09:30', 'BOOKED', 'Thyroid panel review', NULL),
(10, 2, CURRENT_DATE + INTERVAL '2 days', '14:00', 'BOOKED', 'Acne flare-up consultation', NULL),
(8, 1, CURRENT_DATE - INTERVAL '1 day', '16:00', 'CANCELLED', 'General checkup', 'Cancelled by patient');

-- 5. Prescriptions (4 prescriptions linked to completed appointments)
INSERT INTO prescriptions (appointment_id, doctor_id, patient_id, diagnosis, medicines_json, instructions) VALUES
(1, 1, 7, 'Borderline Hypertension & Fatigue', '[{"medicine_id": 4, "name": "Atorva 10mg", "dosage": "1 tab daily after dinner", "days": 30}, {"medicine_id": 14, "name": "Ecosprin 75mg", "dosage": "1 tab after lunch", "days": 30}]', 'Monitor BP twice a week and walk 30 minutes daily.'),
(2, 4, 7, 'Acute Viral Pharyngitis', '[{"medicine_id": 1, "name": "Dolo 650mg", "dosage": "1 tab SOS for fever", "days": 5}, {"medicine_id": 13, "name": "Limcee 500mg", "dosage": "1 tab daily", "days": 10}]', 'Warm saline gargles twice daily.'),
(3, 2, 8, 'Allergic Contact Dermatitis', '[{"medicine_id": 6, "name": "Cetirizine 10mg", "dosage": "1 tab at bedtime", "days": 7}]', 'Avoid scented soaps for 2 weeks.'),
(4, 3, 9, 'Acute Lumbar Strain', '[{"medicine_id": 11, "name": "Volini Gel 30g", "dosage": "Apply locally twice daily", "days": 10}, {"medicine_id": 8, "name": "Shelcal 500mg", "dosage": "1 tab after breakfast", "days": 15}]', 'Avoid heavy lifting for 10 days.');

-- 6. Lab Tests Catalog (7 lab tests)
INSERT INTO lab_tests (test_name, category, description, price, turnaround_hours) VALUES
('Complete Blood Count (CBC)', 'Hematology', 'Evaluates red blood cells, white blood cells, hemoglobin, and platelets.', 350.00, 12),
('Lipid Profile', 'Cardiology', 'Measures total cholesterol, HDL, LDL, and triglycerides.', 750.00, 24),
('HbA1c (Glycated Hemoglobin)', 'Diabetes', '3-month average blood sugar control marker.', 550.00, 12),
('Thyroid Function Test (T3, T4, TSH)', 'Endocrinology', 'Comprehensive thyroid hormone screening.', 650.00, 24),
('Liver Function Test (LFT)', 'Biochemistry', 'Assesses liver enzymes, bilirubin, and total protein.', 700.00, 24),
('Kidney Function Test (KFT)', 'Biochemistry', 'Measures creatinine, urea, uric acid, and electrolytes.', 680.00, 24),
('Vitamin D Total (25-OH)', 'Wellness', 'Checks Vitamin D deficiency levels.', 1100.00, 36);

-- 7. Sample Lab Bookings & Pharmacy Orders
INSERT INTO lab_bookings (patient_id, lab_test_id, booking_date, slot_time, status, report_summary) VALUES
(7, 2, CURRENT_DATE - INTERVAL '4 days', '08:30', 'REPORT_READY', 'Total Cholesterol: 188 mg/dL, LDL: 112 mg/dL, HDL: 48 mg/dL - Within borderline normal limits.'),
(7, 1, CURRENT_DATE + INTERVAL '1 day', '09:00', 'BOOKED', NULL),
(8, 4, CURRENT_DATE, '08:00', 'SAMPLE_COLLECTED', NULL);

INSERT INTO pharmacy_orders (patient_id, prescription_id, total_amount, status, delivery_address) VALUES
(7, 1, 127.00, 'FULFILLED', 'B-42, Malviya Nagar, Jaipur'),
(7, 2, 56.00, 'PENDING', 'B-42, Malviya Nagar, Jaipur');

INSERT INTO order_items (order_id, medicine_id, quantity, unit_price) VALUES
(1, 4, 1, 115.00),
(1, 14, 1, 12.00),
(2, 1, 1, 32.00),
(2, 13, 1, 24.00);