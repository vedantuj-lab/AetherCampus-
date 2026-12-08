export type UserRole = 'admin' | 'faculty' | 'registrar';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
}

export interface HealthResponse {
  success: boolean;
  status: string;
  service: string;
  version: string;
  uptimeSeconds: number;
  queryLatencyMs: number;
  database: {
    engine: string;
    mode: 'mysql' | 'embedded-preview';
    poolConfigured: boolean;
  };
  metrics: {
    totalStudents: number;
    activeStudents: number;
    departments: number;
  };
  timestamp: string;
}

export interface Student {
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
  status: 'active' | 'probation' | 'graduated' | 'on_leave';
  profile_image: string | null;
  deleted_at: string | null;
  created_at: string;
}

export interface DashboardAnalytics {
  studentCount: number;
  activeStudents: number;
  gpaAverage: number;
  attendanceAverage: number;
  departmentBreakdown: {
    department: string;
    studentCount: number;
    avgGpa: number;
    avgAttendance: number;
  }[];
  statusBreakdown: Record<string, number>;
  yearDistribution: { year: number; count: number }[];
}

export interface RankedStudent {
  rank: number;
  student_id: string;
  full_name: string;
  department: string;
  course?: string;
  year: number;
  gpa: number;
  attendance: number;
  profile_image: string | null;
  badgeCount?: number;
}

export interface InsightsData {
  attendanceWarnings: {
    student_id: string;
    full_name: string;
    department: string;
    attendance: number;
    gpa: number;
    status: string;
    severity: 'critical' | 'warning';
    recommendation: string;
  }[];
  topDepartments: {
    department: string;
    studentCount: number;
    avgGpa: number;
    avgAttendance: number;
    compositeIndex: number;
  }[];
  performanceTrends: {
    cohort: string;
    studentCount: number;
    avgGpa: number;
    avgAttendance: number;
    honorsRate: number;
  }[];
}

export interface ActivityLog {
  id: number;
  student_id: string | null;
  action: string;
  action_type: string;
  actor_email: string | null;
  timestamp: string;
}
