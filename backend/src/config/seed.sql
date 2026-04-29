-- ══════════════════════════════════════════════════
-- AltaAtención — Datos de Prueba (Seed)
-- Ejecutar con: mysql -u root -p altatencion_db < seed.sql
-- ══════════════════════════════════════════════════

USE altatencion_db;

-- USUARIOS (password para todos: Admin123!)
INSERT INTO users (name, email, password, role) VALUES
('Admin Demo', 'admin@altatencion.com', '$2b$12$LJ3m4ys8Kqx0vZKxXQxJheVJ4Y1K.nR5vE5w8f6UKqr5m9QmYdHWG', 'admin'),
('Carlos Méndez', 'carlos@altatencion.com', '$2b$12$LJ3m4ys8Kqx0vZKxXQxJheVJ4Y1K.nR5vE5w8f6UKqr5m9QmYdHWG', 'worker'),
('Pedro Técnico', 'pedro@altatencion.com', '$2b$12$LJ3m4ys8Kqx0vZKxXQxJheVJ4Y1K.nR5vE5w8f6UKqr5m9QmYdHWG', 'worker');

-- CLIENTES
INSERT INTO customers (contact_name, company_name, phone, email) VALUES
('Juan Ramírez', 'Transportes Ramírez SA', '614-555-1234', 'juan@transportesramirez.com'),
('Miguel López', 'Fletes del Norte', '614-555-5678', 'miguel@fletesdelnorte.com'),
('Roberto Sánchez', 'Transportes del Sur', '614-555-9012', 'roberto@transportesdelsur.com'),
('Auto García', 'Auto García y Asociados', '614-555-3456', 'contacto@autogarcia.com');

-- MOTORES — Juan Ramírez (customer_id=1): 3 motores
INSERT INTO motors (customer_id, brand, model, serial_number, year, vehicle_brand, vehicle_model, problem_desc, status) VALUES
(1, 'Caterpillar', 'C15', 'CAT-C15-2019-4521', 2019, 'Kenworth', 'T680', 'Pérdida de potencia y humo negro excesivo', 'en_proceso'),
(1, 'Cummins', 'ISX 15', 'CUM-ISX15-2020-7832', 2020, 'Peterbilt', '579', 'Fuga de aceite en sello trasero', 'en_proceso'),
(1, 'Detroit Diesel', 'DD15', 'DET-DD15-2018-3291', 2018, 'Freightliner', 'Cascadia', 'Overhaul completo a 800,000 km', 'completado');

-- MOTORES — Miguel López (customer_id=2): 2 motores
INSERT INTO motors (customer_id, brand, model, serial_number, year, vehicle_brand, vehicle_model, problem_desc, status) VALUES
(2, 'Paccar', 'MX-13', 'PAC-MX13-2021-1156', 2021, 'Kenworth', 'T880', 'Falla en turbo e inyectores', 'en_proceso'),
(2, 'Volvo', 'D13', 'VOL-D13-2017-8844', 2017, 'Volvo', 'VNL 780', 'Calentamiento excesivo', 'diagnostico');

-- MOTORES — Transportes del Sur (customer_id=3): 1 motor
INSERT INTO motors (customer_id, brand, model, serial_number, year, vehicle_brand, vehicle_model, problem_desc, status) VALUES
(3, 'Cummins', 'ISB 6.7', 'CUM-ISB67-2022-5501', 2022, 'International', 'LT', 'Ruido en la distribución', 'diagnostico');

-- MOTORES — Auto García (customer_id=4): 3 motores
INSERT INTO motors (customer_id, brand, model, serial_number, year, vehicle_brand, vehicle_model, problem_desc, status) VALUES
(4, 'Caterpillar', 'C12', 'CAT-C12-2016-2203', 2016, 'Kenworth', 'T800', 'Pérdida de compresión cilindro 3', 'en_proceso'),
(4, 'Detroit Diesel', 'DD13', 'DET-DD13-2019-6677', 2019, 'Freightliner', 'M2 106', 'Cambio de bomba de agua', 'completado'),
(4, 'Navistar', 'N13', 'NAV-N13-2020-4490', 2020, 'International', 'LoneStar', 'Diagnóstico general 500,000 km', 'en_proceso');

-- TRABAJOS REALIZADOS
INSERT INTO motor_works (motor_id, worker_id, title, description, work_type, cost, work_date) VALUES
(1, 2, 'Diagnóstico inicial', 'Revisión de presión de turbo y análisis de gases de escape', 'diagnostico', 1500.00, '2026-04-20'),
(1, 2, 'Cambio de inyectores', 'Reemplazo de 6 inyectores CAT originales', 'reemplazo', 18500.00, '2026-04-25'),
(2, 3, 'Inspección de sellos', 'Inspección visual y prueba de presión en sellos', 'diagnostico', 800.00, '2026-04-22'),
(3, 3, 'Overhaul completo', 'Desarmado, rectificado y armado completo del motor DD15', 'reparacion', 85000.00, '2026-04-10'),
(4, 2, 'Desmontaje de turbo', 'Retiro y envío a rectificar turbo BorgWarner', 'reparacion', 4500.00, '2026-04-22'),
(7, 2, 'Prueba de compresión', 'Medición de compresión en los 6 cilindros', 'diagnostico', 1200.00, '2026-04-26');

-- ÓRDENES DE REPARACIÓN
INSERT INTO repair_orders (order_number, motor_id, customer_id, worker_id, estimated_cost, status) VALUES
('ORD-2026-001', 1, 1, 2, 25000.00, 'en_proceso'),
('ORD-2026-002', 2, 1, 3, 8500.00, 'aprobada'),
('ORD-2026-003', 3, 1, 3, 85000.00, 'completada'),
('ORD-2026-004', 4, 2, 2, 35000.00, 'en_proceso'),
('ORD-2026-005', 7, 4, 2, 15000.00, 'cotizacion');
