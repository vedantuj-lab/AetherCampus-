import mysql, { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

export type UserRole = 'admin' | 'faculty' | 'registrar';
export type StudentStatus = 'active' | 'probation' | 'graduated' | 'on_leave';
export type BadgeType =
  | 'Top Performer'
  | 'Perfect Attendance'
  | 'Fast Learner'
  | 'Innovation Champion'
  | 'Placement Ready'
  | 'Coding Expert';
export type ActionType =
  | 'CREATION'
  | 'UPDATE'
  | 'DELETION'
  | 'RESTORATION'
  | 'ACHIEVEMENT'
  | 'AUTH';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: string;
}

export interface DepartmentRecord {
  id: number;
  department_name: string;
  hod_name: string;
  building: string;
  created_at: string;
}

export interface StudentRecord {
  id: number;
  student_id: string;
  full_name: string;
  email: string;
  phone: string;
  department: string;
  course: string;
  year: number;
  attendance: number;
  gpa: number;
  status: StudentStatus;
  profile_image: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AchievementRecord {
  id: number;
  student_id: string;
  achievement_name: string;
  badge_type: BadgeType;
  awarded_at: string;
}

export interface ActivityRecord {
  id: number;
  student_id: string | null;
  action: string;
  action_type: ActionType;
  actor_email: string | null;
  timestamp: string;
}

export interface StudentQueryParams {
  search?: string;
  department?: string;
  status?: string;
  year?: number;
  includeDeleted?: boolean;
  sortBy?: 'full_name' | 'gpa' | 'attendance' | 'year' | 'created_at' | 'student_id';
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}

const INITIAL_DEPARTMENTS: Omit<DepartmentRecord, 'id' | 'created_at'>[] = [
  { department_name: 'Computer Science', hod_name: 'Dr. Arishta Menon', building: 'Turing Hall' },
  { department_name: 'Data Science', hod_name: 'Prof. Henrik Lindqvist', building: 'Euler Pavilion' },
  { department_name: 'Electrical Engineering', hod_name: 'Dr. Nadia Al-Mansoor', building: 'Maxwell Wing' },
  { department_name: 'Mechanical Engineering', hod_name: 'Prof. Thomas Vance', building: 'Carnot Center' },
  { department_name: 'Business Analytics', hod_name: 'Dr. Claire Beaumont', building: 'Keynes Commons' },
];

const INITIAL_STUDENTS: Omit<StudentRecord, 'id' | 'deleted_at' | 'created_at' | 'updated_at'>[] = [
  {
    student_id: 'NP-2026-001',
    full_name: 'Maya Sharma',
    email: 'maya.sharma@newpart.edu',
    phone: '+1-415-890-2104',
    department: 'Computer Science',
    course: 'B.S. Distributed Systems',
    year: 4,
    attendance: 98.4,
    gpa: 3.96,
    status: 'active',
    profile_image: '/src/assets/images/student_avatar_maya_1796750850413.jpg',
  },
  {
    student_id: 'NP-2026-002',
    full_name: 'Liam Chen',
    email: 'liam.chen@newpart.edu',
    phone: '+1-415-890-2119',
    department: 'Electrical Engineering',
    course: 'B.S. Embedded Robotics',
    year: 3,
    attendance: 99.2,
    gpa: 3.91,
    status: 'active',
    profile_image: '/src/assets/images/student_avatar_liam_1796750851857.jpg',
  },
  {
    student_id: 'NP-2026-003',
    full_name: 'Elena Rostova',
    email: 'elena.rostova@newpart.edu',
    phone: '+1-415-890-2135',
    department: 'Data Science',
    course: 'M.S. Statistical Learning',
    year: 2,
    attendance: 97.6,
    gpa: 3.94,
    status: 'active',
    profile_image: '/src/assets/images/student_avatar_elena_1796750851864.jpg',
  },
  {
    student_id: 'NP-2026-004',
    full_name: 'Marcus Vance',
    email: 'marcus.vance@newpart.edu',
    phone: '+1-415-890-2142',
    department: 'Computer Science',
    course: 'B.S. Cloud Architecture',
    year: 3,
    attendance: 95.1,
    gpa: 3.82,
    status: 'active',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-005',
    full_name: 'Priya Nair',
    email: 'priya.nair@newpart.edu',
    phone: '+1-415-890-2158',
    department: 'Data Science',
    course: 'B.S. Applied Mathematics',
    year: 4,
    attendance: 100.0,
    gpa: 3.89,
    status: 'active',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-006',
    full_name: 'Julian Alvarez',
    email: 'julian.alvarez@newpart.edu',
    phone: '+1-415-890-2167',
    department: 'Mechanical Engineering',
    course: 'B.S. Mechatronics',
    year: 2,
    attendance: 71.4,
    gpa: 2.74,
    status: 'probation',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-007',
    full_name: 'Hannah Park',
    email: 'hannah.park@newpart.edu',
    phone: '+1-415-890-2173',
    department: 'Business Analytics',
    course: 'B.B.A. Quantitative Finance',
    year: 3,
    attendance: 94.8,
    gpa: 3.76,
    status: 'active',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-008',
    full_name: 'Devon Brooks',
    email: 'devon.brooks@newpart.edu',
    phone: '+1-415-890-2189',
    department: 'Electrical Engineering',
    course: 'B.S. VLSI Design',
    year: 4,
    attendance: 62.8,
    gpa: 2.48,
    status: 'probation',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-009',
    full_name: 'Sofia Conti',
    email: 'sofia.conti@newpart.edu',
    phone: '+1-415-890-2195',
    department: 'Computer Science',
    course: 'M.S. Systems Security',
    year: 1,
    attendance: 96.5,
    gpa: 3.87,
    status: 'active',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-010',
    full_name: 'Omar Farooq',
    email: 'omar.farooq@newpart.edu',
    phone: '+1-415-890-2208',
    department: 'Mechanical Engineering',
    course: 'B.S. Thermofluids',
    year: 3,
    attendance: 89.2,
    gpa: 3.45,
    status: 'active',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-011',
    full_name: 'Chloe Bennett',
    email: 'chloe.bennett@newpart.edu',
    phone: '+1-415-890-2214',
    department: 'Business Analytics',
    course: 'B.B.A. Operations Research',
    year: 4,
    attendance: 93.4,
    gpa: 3.68,
    status: 'graduated',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-012',
    full_name: 'Kenji Takahashi',
    email: 'kenji.takahashi@newpart.edu',
    phone: '+1-415-890-2229',
    department: 'Data Science',
    course: 'B.S. Machine Learning',
    year: 1,
    attendance: 91.8,
    gpa: 3.64,
    status: 'active',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-013',
    full_name: 'Amara Okafor',
    email: 'amara.okafor@newpart.edu',
    phone: '+1-415-890-2236',
    department: 'Computer Science',
    course: 'B.S. Compiler Design',
    year: 2,
    attendance: 73.2,
    gpa: 3.12,
    status: 'active',
    profile_image: null,
  },
  {
    student_id: 'NP-2026-014',
    full_name: 'Lucas Weber',
    email: 'lucas.weber@newpart.edu',
    phone: '+1-415-890-2241',
    department: 'Electrical Engineering',
    course: 'B.S. Power Electronics',
    year: 2,
    attendance: 84.5,
    gpa: 3.31,
    status: 'on_leave',
    profile_image: null,
  },
];

const INITIAL_ACHIEVEMENTS: Omit<AchievementRecord, 'id' | 'awarded_at'>[] = [
  { student_id: 'NP-2026-001', achievement_name: "Dean's List Honors — Distributed Systems Capstone", badge_type: 'Top Performer' },
  { student_id: 'NP-2026-001', achievement_name: 'Open Campus Compiler Grant Winner', badge_type: 'Innovation Champion' },
  { student_id: 'NP-2026-002', achievement_name: 'Autonomous Rover Control Award', badge_type: 'Innovation Champion' },
  { student_id: 'NP-2026-002', achievement_name: 'Zero-Absence Engineering Term', badge_type: 'Perfect Attendance' },
  { student_id: 'NP-2026-003', achievement_name: 'Bayesian Inference Symposium First Place', badge_type: 'Top Performer' },
  { student_id: 'NP-2026-003', achievement_name: 'Accelerated Graduate Track Completion', badge_type: 'Fast Learner' },
  { student_id: 'NP-2026-005', achievement_name: '100% Annual Attendance Citation', badge_type: 'Perfect Attendance' },
  { student_id: 'NP-2026-004', achievement_name: 'Cloud Fault-Tolerance Hackathon Lead', badge_type: 'Innovation Champion' },
  { student_id: 'NP-2026-009', achievement_name: 'First-Semester Kernel Lab Mastery', badge_type: 'Fast Learner' },
  { student_id: 'NP-2026-007', achievement_name: 'Quantitative Risk Modeling Honor', badge_type: 'Top Performer' },
];

const INITIAL_ACTIVITIES: Omit<ActivityRecord, 'id'>[] = [
  { student_id: 'NP-2026-001', action: 'Student record NP-2026-001 enrolled in Computer Science', action_type: 'CREATION', actor_email: 'registrar@newpart.edu', timestamp: new Date(Date.now() - 86400000 * 6).toISOString() },
  { student_id: 'NP-2026-001', action: 'Awarded Top Performer badge for Distributed Systems Capstone', action_type: 'ACHIEVEMENT', actor_email: 'dean@newpart.edu', timestamp: new Date(Date.now() - 86400000 * 5).toISOString() },
  { student_id: 'NP-2026-002', action: 'Student record NP-2026-002 enrolled in Electrical Engineering', action_type: 'CREATION', actor_email: 'registrar@newpart.edu', timestamp: new Date(Date.now() - 86400000 * 4).toISOString() },
  { student_id: 'NP-2026-003', action: 'Awarded Fast Learner badge for Accelerated Graduate Track', action_type: 'ACHIEVEMENT', actor_email: 'dean@newpart.edu', timestamp: new Date(Date.now() - 86400000 * 3).toISOString() },
  { student_id: 'NP-2026-006', action: 'Attendance threshold warning flagged at 71.40%', action_type: 'UPDATE', actor_email: 'system@newpart.edu', timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
  { student_id: 'NP-2026-008', action: 'Academic probation status updated after mid-term review', action_type: 'UPDATE', actor_email: 'registrar@newpart.edu', timestamp: new Date(Date.now() - 86400000 * 1.5).toISOString() },
  { student_id: 'NP-2026-005', action: 'Awarded Perfect Attendance badge for 100.00% record', action_type: 'ACHIEVEMENT', actor_email: 'system@newpart.edu', timestamp: new Date(Date.now() - 3600000 * 14).toISOString() },
  { student_id: 'NP-2026-011', action: 'Status updated to graduated upon degree audit completion', action_type: 'UPDATE', actor_email: 'registrar@newpart.edu', timestamp: new Date(Date.now() - 3600000 * 4).toISOString() },
];

class EmbeddedRelationalStore {
  users: UserRecord[] = [];
  departments: DepartmentRecord[] = [];
  students: StudentRecord[] = [];
  achievements: AchievementRecord[] = [];
  activities: ActivityRecord[] = [];
  revokedTokens = new Map<string, number>();

  private seq = { users: 1, departments: 1, students: 1, achievements: 1, activities: 1 };

  constructor() {
    this.seedDefaults(true);
  }

  seedDefaults(resetAll = false) {
    if (resetAll) {
      this.departments = [];
      this.students = [];
      this.achievements = [];
      this.activities = [];
      this.seq.departments = 1;
      this.seq.students = 1;
      this.seq.achievements = 1;
      this.seq.activities = 1;
    }

    if (this.departments.length === 0) {
      const now = new Date().toISOString();
      for (const d of INITIAL_DEPARTMENTS) {
        this.departments.push({ id: this.seq.departments++, ...d, created_at: now });
      }
    }

    if (this.students.length === 0) {
      const now = new Date().toISOString();
      for (const s of INITIAL_STUDENTS) {
        this.students.push({
          id: this.seq.students++,
          ...s,
          deleted_at: null,
          created_at: now,
          updated_at: now,
        });
      }
    }

    if (this.achievements.length === 0) {
      const now = new Date().toISOString();
      for (const a of INITIAL_ACHIEVEMENTS) {
        this.achievements.push({ id: this.seq.achievements++, ...a, awarded_at: now });
      }
    }

    if (this.activities.length === 0) {
      for (const act of INITIAL_ACTIVITIES) {
        this.activities.push({ id: this.seq.activities++, ...act });
      }
    }
  }
}

class DatabaseService {
  private pool: Pool | null = null;
  private mode: 'mysql' | 'embedded-preview' = 'embedded-preview';
  private store = new EmbeddedRelationalStore();
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    const host = process.env.DB_HOST || process.env.MYSQL_HOST;
    const user = process.env.DB_USER || process.env.MYSQL_USER;
    const database = process.env.DB_NAME || process.env.MYSQL_DATABASE || 'newpart_erp';

    if (host && user) {
      try {
        this.pool = mysql.createPool({
          host,
          port: Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3306),
          user,
          password: process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD || '',
          database,
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0,
        });
        await this.pool.query('SELECT 1');
        this.mode = 'mysql';
        await this.ensureMysqlSchemaAndSeed();
        return;
      } catch (err) {
        console.warn('[NewPart DB] MySQL connection unavailable, switching to embedded relational store:', (err as Error).message);
        this.pool = null;
        this.mode = 'embedded-preview';
      }
    }
  }

  private async ensureMysqlSchemaAndSeed(): Promise<void> {
    if (!this.pool) return;
    const schemaPath = path.resolve(process.cwd(), 'sql', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const raw = fs.readFileSync(schemaPath, 'utf8');
      const statements = raw
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && !s.startsWith('--') && !s.toUpperCase().startsWith('CREATE DATABASE') && !s.toUpperCase().startsWith('USE '));
      for (const stmt of statements) {
        await this.pool.query(stmt);
      }
    }
    const [rows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM students');
    if (Number(rows[0]?.cnt ?? 0) === 0) {
      await this.resetSeedData('system@newpart.edu');
    }
  }

  getStorageInfo() {
    return {
      engine: this.mode === 'mysql' ? 'MySQL 8.0 (mysql2 pool)' : 'In-Process Relational Engine (MySQL Schema Compatible)',
      mode: this.mode,
      poolConfigured: Boolean(this.pool),
    };
  }

  // ---- Users & Auth ----
  async countUsers(): Promise<number> {
    if (this.pool) {
      const [rows] = await this.pool.execute<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM users');
      return Number(rows[0]?.cnt ?? 0);
    }
    return this.store.users.length;
  }

  async countAdmins(): Promise<number> {
    if (this.pool) {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT COUNT(*) AS cnt FROM users WHERE role = ?',
        ['admin']
      );
      return Number(rows[0]?.cnt ?? 0);
    }
    return this.store.users.filter((u) => u.role === 'admin').length;
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    if (this.pool) {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT id, name, email, password, role, created_at FROM users WHERE LOWER(email) = ? LIMIT 1',
        [normalized]
      );
      return (rows[0] as UserRecord) || null;
    }
    return this.store.users.find((u) => u.email.toLowerCase() === normalized) || null;
  }

  async findUserById(id: number): Promise<Omit<UserRecord, 'password'> | null> {
    if (this.pool) {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT id, name, email, role, created_at FROM users WHERE id = ? LIMIT 1',
        [id]
      );
      return (rows[0] as Omit<UserRecord, 'password'>) || null;
    }
    const user = this.store.users.find((u) => u.id === id);
    if (!user) return null;
    const { password: _pw, ...safe } = user;
    return safe;
  }

  async createUser(input: { name: string; email: string; passwordHash: string; role: UserRole }): Promise<Omit<UserRecord, 'password'>> {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (this.pool) {
      const [res] = await this.pool.execute<ResultSetHeader>(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [input.name.trim(), normalizedEmail, input.passwordHash, input.role]
      );
      const created = await this.findUserById(res.insertId);
      if (!created) throw new Error('Failed to load created user');
      return created;
    }
    const now = new Date().toISOString();
    const nextId = this.store.users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
    const record: UserRecord = {
      id: nextId,
      name: input.name.trim(),
      email: normalizedEmail,
      password: input.passwordHash,
      role: input.role,
      created_at: now,
    };
    this.store.users.push(record);
    const { password: _pw, ...safe } = record;
    return safe;
  }

  async revokeToken(jti: string, expiresAtMs: number): Promise<void> {
    if (this.pool) {
      await this.pool.execute(
        'INSERT IGNORE INTO revoked_tokens (jti, expires_at) VALUES (?, FROM_UNIXTIME(?))',
        [jti, Math.floor(expiresAtMs / 1000)]
      );
      return;
    }
    this.store.revokedTokens.set(jti, expiresAtMs);
  }

  async isTokenRevoked(jti: string): Promise<boolean> {
    if (this.pool) {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT id FROM revoked_tokens WHERE jti = ? LIMIT 1',
        [jti]
      );
      return rows.length > 0;
    }
    return this.store.revokedTokens.has(jti);
  }

  // ---- Departments ----
  async listDepartments() {
    if (this.pool) {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        `SELECT d.*, COUNT(s.id) AS student_count,
                ROUND(AVG(s.gpa), 2) AS avg_gpa,
                ROUND(AVG(s.attendance), 2) AS avg_attendance
         FROM departments d
         LEFT JOIN students s ON s.department = d.department_name AND s.deleted_at IS NULL
         GROUP BY d.id
         ORDER BY d.department_name ASC`
      );
      return rows;
    }
    return this.store.departments
      .map((d) => {
        const deptStudents = this.store.students.filter(
          (s) => s.department === d.department_name && !s.deleted_at
        );
        const count = deptStudents.length;
        const avgGpa = count ? Number((deptStudents.reduce((a, b) => a + b.gpa, 0) / count).toFixed(2)) : 0;
        const avgAtt = count ? Number((deptStudents.reduce((a, b) => a + b.attendance, 0) / count).toFixed(2)) : 0;
        return { ...d, student_count: count, avg_gpa: avgGpa, avg_attendance: avgAtt };
      })
      .sort((a, b) => a.department_name.localeCompare(b.department_name));
  }

  async createDepartment(input: { department_name: string; hod_name: string; building?: string }) {
    const building = input.building?.trim() || 'Academic Block A';
    if (this.pool) {
      const [res] = await this.pool.execute<ResultSetHeader>(
        'INSERT INTO departments (department_name, hod_name, building) VALUES (?, ?, ?)',
        [input.department_name.trim(), input.hod_name.trim(), building]
      );
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM departments WHERE id = ?',
        [res.insertId]
      );
      return rows[0];
    }
    const existing = this.store.departments.find(
      (d) => d.department_name.toLowerCase() === input.department_name.trim().toLowerCase()
    );
    if (existing) throw new Error('Department already exists');
    const nextId = this.store.departments.reduce((m, d) => Math.max(m, d.id), 0) + 1;
    const created: DepartmentRecord = {
      id: nextId,
      department_name: input.department_name.trim(),
      hod_name: input.hod_name.trim(),
      building,
      created_at: new Date().toISOString(),
    };
    this.store.departments.push(created);
    return created;
  }

  // ---- Students ----
  async listStudents(params: StudentQueryParams) {
    const page = Math.max(1, Number(params.page || 1));
    const limit = Math.min(100, Math.max(1, Number(params.limit || 10)));
    const offset = (page - 1) * limit;
    const allowedSort = new Set(['full_name', 'gpa', 'attendance', 'year', 'created_at', 'student_id']);
    const sortBy = params.sortBy && allowedSort.has(params.sortBy) ? params.sortBy : 'created_at';
    const sortOrder = params.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    if (this.pool) {
      const where: string[] = [];
      const values: (string | number)[] = [];
      if (!params.includeDeleted) {
        where.push('deleted_at IS NULL');
      }
      if (params.search) {
        where.push('(full_name LIKE ? OR student_id LIKE ? OR email LIKE ? OR course LIKE ?)');
        const q = `%${params.search.trim()}%`;
        values.push(q, q, q, q);
      }
      if (params.department) {
        where.push('department = ?');
        values.push(params.department);
      }
      if (params.status) {
        where.push('status = ?');
        values.push(params.status);
      }
      if (params.year) {
        where.push('year = ?');
        values.push(Number(params.year));
      }

      const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
      const [countRows] = await this.pool.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS total FROM students ${whereClause}`,
        values
      );
      const total = Number(countRows[0]?.total ?? 0);

      const [rows] = await this.pool.execute<RowDataPacket[]>(
        `SELECT * FROM students ${whereClause} ORDER BY ${sortBy} ${sortOrder} LIMIT ? OFFSET ?`,
        [...values, limit, offset]
      );

      return {
        data: rows as StudentRecord[],
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      };
    }

    let list = [...this.store.students];
    if (!params.includeDeleted) {
      list = list.filter((s) => s.deleted_at === null);
    }
    if (params.search) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (s) =>
          s.full_name.toLowerCase().includes(q) ||
          s.student_id.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q)
      );
    }
    if (params.department) {
      list = list.filter((s) => s.department.toLowerCase() === params.department!.toLowerCase());
    }
    if (params.status) {
      list = list.filter((s) => s.status === params.status);
    }
    if (params.year) {
      list = list.filter((s) => s.year === Number(params.year));
    }

    list.sort((a, b) => {
      const av = a[sortBy];
      const bv = b[sortBy];
      let cmp = 0;
      if (typeof av === 'number' && typeof bv === 'number') {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv));
      }
      return sortOrder === 'ASC' ? cmp : -cmp;
    });

    const total = list.length;
    const paged = list.slice(offset, offset + limit);

    return {
      data: paged,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getStudentById(identifier: string, includeDeleted = false): Promise<{
    student: StudentRecord;
    achievements: AchievementRecord[];
    activities: ActivityRecord[];
  } | null> {
    const isNumeric = /^\d+$/.test(identifier);
    let student: StudentRecord | null = null;

    if (this.pool) {
      const sql = isNumeric
        ? `SELECT * FROM students WHERE id = ? ${includeDeleted ? '' : 'AND deleted_at IS NULL'} LIMIT 1`
        : `SELECT * FROM students WHERE student_id = ? ${includeDeleted ? '' : 'AND deleted_at IS NULL'} LIMIT 1`;
      const [rows] = await this.pool.execute<RowDataPacket[]>(sql, [isNumeric ? Number(identifier) : identifier]);
      student = (rows[0] as StudentRecord) || null;
      if (!student) return null;

      const [achRows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM achievements WHERE student_id = ? ORDER BY awarded_at DESC',
        [student.student_id]
      );
      const [actRows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM activities WHERE student_id = ? ORDER BY timestamp DESC LIMIT 20',
        [student.student_id]
      );
      return {
        student,
        achievements: achRows as AchievementRecord[],
        activities: actRows as ActivityRecord[],
      };
    }

    student =
      this.store.students.find((s) => {
        const match = isNumeric ? s.id === Number(identifier) : s.student_id.toLowerCase() === identifier.toLowerCase();
        return match && (includeDeleted || s.deleted_at === null);
      }) || null;

    if (!student) return null;

    const achievements = this.store.achievements.filter((a) => a.student_id === student!.student_id);
    const activities = this.store.activities
      .filter((a) => a.student_id === student!.student_id)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, 20);

    return { student, achievements, activities };
  }

  async createStudent(
    input: {
      student_id?: string;
      full_name: string;
      email: string;
      phone: string;
      department: string;
      course: string;
      year: number;
      attendance?: number;
      gpa?: number;
      status?: StudentStatus;
      profile_image?: string | null;
    },
    actorEmail: string
  ): Promise<StudentRecord> {
    const studentCode =
      input.student_id?.trim() ||
      `NP-2026-${String(Math.floor(100 + Math.random() * 899))}`;
    const attendance = input.attendance ?? 100;
    const gpa = input.gpa ?? 3.5;
    const status: StudentStatus = input.status ?? 'active';

    if (this.pool) {
      const [res] = await this.pool.execute<ResultSetHeader>(
        `INSERT INTO students (student_id, full_name, email, phone, department, course, year, attendance, gpa, status, profile_image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          studentCode,
          input.full_name.trim(),
          input.email.trim().toLowerCase(),
          input.phone.trim(),
          input.department.trim(),
          input.course.trim(),
          Number(input.year),
          Number(attendance),
          Number(gpa),
          status,
          input.profile_image || null,
        ]
      );
      await this.logActivity(
        studentCode,
        `Student record ${studentCode} (${input.full_name.trim()}) enrolled in ${input.department.trim()}`,
        'CREATION',
        actorEmail
      );
      const created = await this.getStudentById(String(res.insertId));
      return created!.student;
    }

    const dup = this.store.students.find(
      (s) =>
        s.student_id.toLowerCase() === studentCode.toLowerCase() ||
        s.email.toLowerCase() === input.email.trim().toLowerCase()
    );
    if (dup) {
      throw new Error('Student ID or email already exists');
    }

    const now = new Date().toISOString();
    const nextId = this.store.students.reduce((m, s) => Math.max(m, s.id), 0) + 1;
    const created: StudentRecord = {
      id: nextId,
      student_id: studentCode,
      full_name: input.full_name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      department: input.department.trim(),
      course: input.course.trim(),
      year: Number(input.year),
      attendance: Number(attendance),
      gpa: Number(gpa),
      status,
      profile_image: input.profile_image || null,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    };
    this.store.students.push(created);
    await this.logActivity(
      studentCode,
      `Student record ${studentCode} (${created.full_name}) enrolled in ${created.department}`,
      'CREATION',
      actorEmail
    );
    return created;
  }

  async updateStudent(
    identifier: string,
    updates: Partial<{
      full_name: string;
      email: string;
      phone: string;
      department: string;
      course: string;
      year: number;
      attendance: number;
      gpa: number;
      status: StudentStatus;
      profile_image: string | null;
    }>,
    actorEmail: string
  ): Promise<StudentRecord | null> {
    const existing = await this.getStudentById(identifier);
    if (!existing) return null;
    const target = existing.student;

    const changedFields = Object.keys(updates).filter(
      (k) => (updates as Record<string, unknown>)[k] !== undefined
    );

    if (this.pool) {
      const fields: string[] = [];
      const values: (string | number | null)[] = [];
      for (const key of changedFields) {
        fields.push(`${key} = ?`);
        const val = (updates as Record<string, unknown>)[key];
        values.push(val === undefined ? null : (val as string | number | null));
      }
      if (fields.length > 0) {
        await this.pool.execute(
          `UPDATE students SET ${fields.join(', ')} WHERE id = ?`,
          [...values, target.id]
        );
      }
      await this.logActivity(
        target.student_id,
        `Updated ${changedFields.join(', ') || 'profile'} for ${target.student_id}`,
        'UPDATE',
        actorEmail
      );
      const updated = await this.getStudentById(String(target.id));
      return updated?.student || null;
    }

    const idx = this.store.students.findIndex((s) => s.id === target.id);
    if (idx === -1) return null;
    this.store.students[idx] = {
      ...this.store.students[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    await this.logActivity(
      target.student_id,
      `Updated ${changedFields.join(', ') || 'profile'} for ${target.student_id}`,
      'UPDATE',
      actorEmail
    );
    return this.store.students[idx];
  }

  async softDeleteStudent(identifier: string, actorEmail: string, hard = false): Promise<StudentRecord | null> {
    const existing = await this.getStudentById(identifier, true);
    if (!existing) return null;
    const target = existing.student;

    if (this.pool) {
      if (hard) {
        await this.pool.execute('DELETE FROM students WHERE id = ?', [target.id]);
      } else {
        await this.pool.execute('UPDATE students SET deleted_at = NOW() WHERE id = ?', [target.id]);
      }
      await this.logActivity(
        target.student_id,
        `${hard ? 'Permanently purged' : 'Soft-deleted'} student record ${target.student_id}`,
        'DELETION',
        actorEmail
      );
      return target;
    }

    const idx = this.store.students.findIndex((s) => s.id === target.id);
    if (idx === -1) return null;
    if (hard) {
      this.store.students.splice(idx, 1);
    } else {
      this.store.students[idx] = {
        ...this.store.students[idx],
        deleted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }
    await this.logActivity(
      target.student_id,
      `${hard ? 'Permanently purged' : 'Soft-deleted'} student record ${target.student_id}`,
      'DELETION',
      actorEmail
    );
    return target;
  }

  async restoreStudent(identifier: string, actorEmail: string): Promise<StudentRecord | null> {
    const existing = await this.getStudentById(identifier, true);
    if (!existing) return null;
    const target = existing.student;

    if (this.pool) {
      await this.pool.execute('UPDATE students SET deleted_at = NULL WHERE id = ?', [target.id]);
      await this.logActivity(
        target.student_id,
        `Restored soft-deleted student record ${target.student_id}`,
        'RESTORATION',
        actorEmail
      );
      const restored = await this.getStudentById(String(target.id));
      return restored?.student || null;
    }

    const idx = this.store.students.findIndex((s) => s.id === target.id);
    if (idx === -1) return null;
    this.store.students[idx] = {
      ...this.store.students[idx],
      deleted_at: null,
      updated_at: new Date().toISOString(),
    };
    await this.logActivity(
      target.student_id,
      `Restored soft-deleted student record ${target.student_id}`,
      'RESTORATION',
      actorEmail
    );
    return this.store.students[idx];
  }

  // ---- Achievements ----
  async listAchievements(badgeType?: string) {
    if (this.pool) {
      const sql = badgeType
        ? `SELECT a.*, s.full_name, s.department, s.gpa FROM achievements a
           JOIN students s ON s.student_id = a.student_id AND s.deleted_at IS NULL
           WHERE a.badge_type = ? ORDER BY a.awarded_at DESC`
        : `SELECT a.*, s.full_name, s.department, s.gpa FROM achievements a
           JOIN students s ON s.student_id = a.student_id AND s.deleted_at IS NULL
           ORDER BY a.awarded_at DESC`;
      const [rows] = await this.pool.execute<RowDataPacket[]>(sql, badgeType ? [badgeType] : []);
      return rows;
    }

    return this.store.achievements
      .filter((a) => !badgeType || a.badge_type === badgeType)
      .map((a) => {
        const stu = this.store.students.find((s) => s.student_id === a.student_id && !s.deleted_at);
        if (!stu) return null;
        return {
          ...a,
          full_name: stu.full_name,
          department: stu.department,
          gpa: stu.gpa,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b!.awarded_at.localeCompare(a!.awarded_at));
  }

  async createAchievement(
    input: { student_id: string; achievement_name: string; badge_type: BadgeType },
    actorEmail: string
  ) {
    const found = await this.getStudentById(input.student_id);
    if (!found) {
      throw new Error(`Student ${input.student_id} not found`);
    }
    const studentCode = found.student.student_id;

    if (this.pool) {
      const [res] = await this.pool.execute<ResultSetHeader>(
        'INSERT INTO achievements (student_id, achievement_name, badge_type) VALUES (?, ?, ?)',
        [studentCode, input.achievement_name.trim(), input.badge_type]
      );
      await this.logActivity(
        studentCode,
        `Awarded ${input.badge_type} badge: ${input.achievement_name.trim()}`,
        'ACHIEVEMENT',
        actorEmail
      );
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM achievements WHERE id = ?',
        [res.insertId]
      );
      return rows[0];
    }

    const nextId = this.store.achievements.reduce((m, a) => Math.max(m, a.id), 0) + 1;
    const created: AchievementRecord = {
      id: nextId,
      student_id: studentCode,
      achievement_name: input.achievement_name.trim(),
      badge_type: input.badge_type,
      awarded_at: new Date().toISOString(),
    };
    this.store.achievements.push(created);
    await this.logActivity(
      studentCode,
      `Awarded ${input.badge_type} badge: ${created.achievement_name}`,
      'ACHIEVEMENT',
      actorEmail
    );
    return created;
  }

  // ---- Activities / Audit Trail ----
  async logActivity(
    studentId: string | null,
    action: string,
    actionType: ActionType,
    actorEmail: string | null
  ) {
    if (this.pool) {
      await this.pool.execute(
        'INSERT INTO activities (student_id, action, action_type, actor_email) VALUES (?, ?, ?, ?)',
        [studentId, action, actionType, actorEmail]
      );
      return;
    }
    const nextId = this.store.activities.reduce((m, a) => Math.max(m, a.id), 0) + 1;
    this.store.activities.unshift({
      id: nextId,
      student_id: studentId,
      action,
      action_type: actionType,
      actor_email: actorEmail,
      timestamp: new Date().toISOString(),
    });
  }

  async listActivities(params: { student_id?: string; action_type?: string; page?: number; limit?: number }) {
    const page = Math.max(1, Number(params.page || 1));
    const limit = Math.min(100, Math.max(1, Number(params.limit || 20)));
    const offset = (page - 1) * limit;

    if (this.pool) {
      const where: string[] = [];
      const values: string[] = [];
      if (params.student_id) {
        where.push('student_id = ?');
        values.push(params.student_id);
      }
      if (params.action_type) {
        where.push('action_type = ?');
        values.push(params.action_type);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const [countRows] = await this.pool.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS total FROM activities ${whereSql}`,
        values
      );
      const total = Number(countRows[0]?.total ?? 0);
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        `SELECT * FROM activities ${whereSql} ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset]
      );
      return {
        data: rows as ActivityRecord[],
        pagination: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
      };
    }

    let list = [...this.store.activities];
    if (params.student_id) {
      list = list.filter((a) => a.student_id?.toLowerCase() === params.student_id!.toLowerCase());
    }
    if (params.action_type) {
      list = list.filter((a) => a.action_type === params.action_type);
    }
    list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    const total = list.length;
    return {
      data: list.slice(offset, offset + limit),
      pagination: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  // ---- Analytics, Rankings & Insights ----
  private async getAllActiveRows(): Promise<StudentRecord[]> {
    if (this.pool) {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM students WHERE deleted_at IS NULL'
      );
      return rows as StudentRecord[];
    }
    return this.store.students.filter((s) => s.deleted_at === null);
  }

  async getDashboardAnalytics() {
    const students = await this.getAllActiveRows();
    const totalStudents = students.length;
    const activeStudents = students.filter((s) => s.status === 'active').length;
    const gpaAverage = totalStudents
      ? Number((students.reduce((sum, s) => sum + Number(s.gpa), 0) / totalStudents).toFixed(2))
      : 0;
    const attendanceAverage = totalStudents
      ? Number((students.reduce((sum, s) => sum + Number(s.attendance), 0) / totalStudents).toFixed(2))
      : 0;

    const deptMap = new Map<string, { count: number; gpaSum: number; attSum: number }>();
    for (const s of students) {
      const entry = deptMap.get(s.department) || { count: 0, gpaSum: 0, attSum: 0 };
      entry.count += 1;
      entry.gpaSum += Number(s.gpa);
      entry.attSum += Number(s.attendance);
      deptMap.set(s.department, entry);
    }

    const departmentBreakdown = Array.from(deptMap.entries()).map(([department, stat]) => ({
      department,
      studentCount: stat.count,
      avgGpa: Number((stat.gpaSum / stat.count).toFixed(2)),
      avgAttendance: Number((stat.attSum / stat.count).toFixed(2)),
    }));

    const statusBreakdown = {
      active: students.filter((s) => s.status === 'active').length,
      probation: students.filter((s) => s.status === 'probation').length,
      graduated: students.filter((s) => s.status === 'graduated').length,
      on_leave: students.filter((s) => s.status === 'on_leave').length,
    };

    const yearDistribution = [1, 2, 3, 4].map((year) => ({
      year,
      count: students.filter((s) => Number(s.year) === year).length,
    }));

    return {
      studentCount: totalStudents,
      activeStudents,
      gpaAverage,
      attendanceAverage,
      departmentBreakdown,
      statusBreakdown,
      yearDistribution,
    };
  }

  async getRankings(department?: string, limit = 5) {
    const all = await this.getAllActiveRows();
    const filtered = department
      ? all.filter((s) => s.department.toLowerCase() === department.toLowerCase())
      : all;
    const achievements = await this.listAchievements();
    const badgeCountMap = new Map<string, number>();
    for (const a of achievements) {
      const code = (a as AchievementRecord).student_id;
      badgeCountMap.set(code, (badgeCountMap.get(code) || 0) + 1);
    }

    const topPerformers = [...filtered]
      .sort((a, b) => Number(b.gpa) - Number(a.gpa) || Number(b.attendance) - Number(a.attendance))
      .slice(0, limit)
      .map((s, idx) => ({
        rank: idx + 1,
        student_id: s.student_id,
        full_name: s.full_name,
        department: s.department,
        course: s.course,
        year: s.year,
        gpa: Number(s.gpa),
        attendance: Number(s.attendance),
        profile_image: s.profile_image,
        badgeCount: badgeCountMap.get(s.student_id) || 0,
      }));

    const attendanceLeaders = [...filtered]
      .sort((a, b) => Number(b.attendance) - Number(a.attendance) || Number(b.gpa) - Number(a.gpa))
      .slice(0, limit)
      .map((s, idx) => ({
        rank: idx + 1,
        student_id: s.student_id,
        full_name: s.full_name,
        department: s.department,
        year: s.year,
        attendance: Number(s.attendance),
        gpa: Number(s.gpa),
        profile_image: s.profile_image,
      }));

    return { topPerformers, attendanceLeaders };
  }

  async getInsights() {
    const students = await this.getAllActiveRows();
    const analytics = await this.getDashboardAnalytics();

    const attendanceWarnings = students
      .filter((s) => Number(s.attendance) < 75)
      .sort((a, b) => Number(a.attendance) - Number(b.attendance))
      .map((s) => ({
        student_id: s.student_id,
        full_name: s.full_name,
        department: s.department,
        attendance: Number(s.attendance),
        gpa: Number(s.gpa),
        status: s.status,
        severity: Number(s.attendance) < 65 ? 'critical' : 'warning',
        recommendation:
          Number(s.attendance) < 65
            ? 'Immediate advisor intervention & attendance recovery plan'
            : 'Automated early-warning notice issued to faculty advisor',
      }));

    const topDepartments = [...analytics.departmentBreakdown]
      .map((d) => ({
        ...d,
        compositeIndex: Number(((d.avgGpa / 4) * 60 + (d.avgAttendance / 100) * 40).toFixed(1)),
      }))
      .sort((a, b) => b.compositeIndex - a.compositeIndex);

    const performanceTrends = [1, 2, 3, 4].map((yr) => {
      const cohort = students.filter((s) => Number(s.year) === yr);
      const count = cohort.length;
      const avgGpa = count ? Number((cohort.reduce((a, b) => a + Number(b.gpa), 0) / count).toFixed(2)) : 0;
      const avgAttendance = count ? Number((cohort.reduce((a, b) => a + Number(b.attendance), 0) / count).toFixed(2)) : 0;
      const honorsRate = count
        ? Number(((cohort.filter((s) => Number(s.gpa) >= 3.7).length / count) * 100).toFixed(1))
        : 0;
      return {
        cohort: `Year ${yr}`,
        studentCount: count,
        avgGpa,
        avgAttendance,
        honorsRate,
      };
    });

    return {
      attendanceWarnings,
      topDepartments,
      performanceTrends,
    };
  }

  async resetSeedData(actorEmail: string) {
    if (this.pool) {
      const seedPath = path.resolve(process.cwd(), 'sql', 'seed.sql');
      if (fs.existsSync(seedPath)) {
        const raw = fs.readFileSync(seedPath, 'utf8');
        const statements = raw
          .split(';')
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && !s.startsWith('--'));
        for (const stmt of statements) {
          await this.pool.query(stmt);
        }
      }
      await this.logActivity(null, 'Demo university ERP dataset seeded via /api/seed', 'UPDATE', actorEmail);
      return;
    }

    this.store.seedDefaults(true);
    await this.logActivity(null, 'Demo university ERP dataset seeded via /api/seed', 'UPDATE', actorEmail);
  }
}

export const db = new DatabaseService();
