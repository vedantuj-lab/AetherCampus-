-- NewPart API — Realistic University ERP Seed Data
-- Run after sql/schema.sql

INSERT INTO departments (department_name, hod_name, building) VALUES
  ('Computer Science', 'Dr. Arishta Menon', 'Turing Hall'),
  ('Data Science', 'Prof. Henrik Lindqvist', 'Euler Pavilion'),
  ('Electrical Engineering', 'Dr. Nadia Al-Mansoor', 'Maxwell Wing'),
  ('Mechanical Engineering', 'Prof. Thomas Vance', 'Carnot Center'),
  ('Business Analytics', 'Dr. Claire Beaumont', 'Keynes Commons')
ON DUPLICATE KEY UPDATE hod_name = VALUES(hod_name);

INSERT INTO students (student_id, full_name, email, phone, department, course, year, attendance, gpa, status, profile_image) VALUES
  ('NP-2026-001', 'Maya Sharma', 'maya.sharma@newpart.edu', '+1-415-890-2104', 'Computer Science', 'B.S. Distributed Systems', 4, 98.40, 3.96, 'active', '/src/assets/images/student_avatar_maya_1796750850413.jpg'),
  ('NP-2026-002', 'Liam Chen', 'liam.chen@newpart.edu', '+1-415-890-2119', 'Electrical Engineering', 'B.S. Embedded Robotics', 3, 99.20, 3.91, 'active', '/src/assets/images/student_avatar_liam_1796750851857.jpg'),
  ('NP-2026-003', 'Elena Rostova', 'elena.rostova@newpart.edu', '+1-415-890-2135', 'Data Science', 'M.S. Statistical Learning', 2, 97.60, 3.94, 'active', '/src/assets/images/student_avatar_elena_1796750851864.jpg'),
  ('NP-2026-004', 'Marcus Vance', 'marcus.vance@newpart.edu', '+1-415-890-2142', 'Computer Science', 'B.S. Cloud Architecture', 3, 95.10, 3.82, 'active', NULL),
  ('NP-2026-005', 'Priya Nair', 'priya.nair@newpart.edu', '+1-415-890-2158', 'Data Science', 'B.S. Applied Mathematics', 4, 100.00, 3.89, 'active', NULL),
  ('NP-2026-006', 'Julian Alvarez', 'julian.alvarez@newpart.edu', '+1-415-890-2167', 'Mechanical Engineering', 'B.S. Mechatronics', 2, 71.40, 2.74, 'probation', NULL),
  ('NP-2026-007', 'Hannah Park', 'hannah.park@newpart.edu', '+1-415-890-2173', 'Business Analytics', 'B.B.A. Quantitative Finance', 3, 94.80, 3.76, 'active', NULL),
  ('NP-2026-008', 'Devon Brooks', 'devon.brooks@newpart.edu', '+1-415-890-2189', 'Electrical Engineering', 'B.S. VLSI Design', 4, 62.80, 2.48, 'probation', NULL),
  ('NP-2026-009', 'Sofia Conti', 'sofia.conti@newpart.edu', '+1-415-890-2195', 'Computer Science', 'M.S. Systems Security', 1, 96.50, 3.87, 'active', NULL),
  ('NP-2026-010', 'Omar Farooq', 'omar.farooq@newpart.edu', '+1-415-890-2208', 'Mechanical Engineering', 'B.S. Thermofluids', 3, 89.20, 3.45, 'active', NULL),
  ('NP-2026-011', 'Chloe Bennett', 'chloe.bennett@newpart.edu', '+1-415-890-2214', 'Business Analytics', 'B.B.A. Operations Research', 4, 93.40, 3.68, 'graduated', NULL),
  ('NP-2026-012', 'Kenji Takahashi', 'kenji.takahashi@newpart.edu', '+1-415-890-2229', 'Data Science', 'B.S. Machine Learning', 1, 91.80, 3.64, 'active', NULL),
  ('NP-2026-013', 'Amara Okafor', 'amara.okafor@newpart.edu', '+1-415-890-2236', 'Computer Science', 'B.S. Compiler Design', 2, 73.20, 3.12, 'active', NULL),
  ('NP-2026-014', 'Lucas Weber', 'lucas.weber@newpart.edu', '+1-415-890-2241', 'Electrical Engineering', 'B.S. Power Electronics', 2, 84.50, 3.31, 'on_leave', NULL)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

INSERT INTO achievements (student_id, achievement_name, badge_type) VALUES
  ('NP-2026-001', 'Dean''s List Honors — Distributed Systems Capstone', 'Top Performer'),
  ('NP-2026-001', 'Open Campus Compiler Grant Winner', 'Innovation Champion'),
  ('NP-2026-002', 'Autonomous Rover Control Award', 'Innovation Champion'),
  ('NP-2026-002', 'Zero-Absence Engineering Term', 'Perfect Attendance'),
  ('NP-2026-003', 'Bayesian Inference Symposium First Place', 'Top Performer'),
  ('NP-2026-003', 'Accelerated Graduate Track Completion', 'Fast Learner'),
  ('NP-2026-005', '100% Annual Attendance Citation', 'Perfect Attendance'),
  ('NP-2026-004', 'Cloud Fault-Tolerance Hackathon Lead', 'Innovation Champion'),
  ('NP-2026-009', 'First-Semester Kernel Lab Mastery', 'Fast Learner'),
  ('NP-2026-007', 'Quantitative Risk Modeling Honor', 'Top Performer');

INSERT INTO activities (student_id, action, action_type, actor_email) VALUES
  ('NP-2026-001', 'Student record NP-2026-001 enrolled in Computer Science', 'CREATION', 'registrar@newpart.edu'),
  ('NP-2026-001', 'Awarded Top Performer badge for Distributed Systems Capstone', 'ACHIEVEMENT', 'dean@newpart.edu'),
  ('NP-2026-002', 'Student record NP-2026-002 enrolled in Electrical Engineering', 'CREATION', 'registrar@newpart.edu'),
  ('NP-2026-003', 'Awarded Fast Learner badge for Accelerated Graduate Track', 'ACHIEVEMENT', 'dean@newpart.edu'),
  ('NP-2026-006', 'Attendance threshold warning flagged at 71.40%', 'UPDATE', 'system@newpart.edu'),
  ('NP-2026-008', 'Academic probation status updated after mid-term review', 'UPDATE', 'registrar@newpart.edu'),
  ('NP-2026-005', 'Awarded Perfect Attendance badge for 100.00% record', 'ACHIEVEMENT', 'system@newpart.edu'),
  ('NP-2026-011', 'Status updated to graduated upon degree audit completion', 'UPDATE', 'registrar@newpart.edu');
