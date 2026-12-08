export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'NewPart API — University Student Management ERP',
    version: '1.0.0',
    description:
      'Production-grade Student Management REST API built with Node.js, Express.js, MySQL, JWT authentication, RBAC, and automated audit logging.',
    contact: {
      name: 'NewPart Platform Engineering',
      email: 'api@newpart.edu',
    },
  },
  servers: [
    {
      url: '/',
      description: 'Current Runtime Environment',
    },
  ],
  tags: [
    { name: 'System', description: 'Health diagnostics, Postman export, and demo seed operations' },
    { name: 'Authentication', description: 'JWT registration, login, token revocation, and profile' },
    { name: 'Students', description: 'Student directory CRUD, search, filtering, pagination, soft delete, and CSV export' },
    { name: 'Analytics & Insights', description: 'University KPIs, cohort rankings, attendance warnings, and performance trends' },
    { name: 'ERP Modules', description: 'Departments, Achievement Badges, and Activity Audit Logs' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Student: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          student_id: { type: 'string', example: 'NP-2026-001' },
          full_name: { type: 'string', example: 'Maya Sharma' },
          email: { type: 'string', format: 'email', example: 'maya.sharma@newpart.edu' },
          phone: { type: 'string', example: '+1-415-890-2104' },
          department: { type: 'string', example: 'Computer Science' },
          course: { type: 'string', example: 'B.S. Distributed Systems' },
          year: { type: 'integer', example: 4 },
          attendance: { type: 'number', format: 'float', example: 98.4 },
          gpa: { type: 'number', format: 'float', example: 3.96 },
          status: { type: 'string', enum: ['active', 'probation', 'graduated', 'on_leave'] },
          profile_image: { type: 'string', nullable: true },
          deleted_at: { type: 'string', nullable: true },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'API Health & Storage Diagnostics',
        responses: {
          200: { description: 'Service healthy with database engine details and uptime' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new ERP operator account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Dr. Jordan Patel' },
                  email: { type: 'string', format: 'email', example: 'jordan@newpart.edu' },
                  password: { type: 'string', minLength: 8, example: 'StrongPass#2026' },
                  role: { type: 'string', enum: ['admin', 'faculty', 'registrar'] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Account registered and JWT issued' },
          409: { description: 'Email already registered' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Authenticate and receive a JWT Bearer token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'JWT issued' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Authentication'],
        summary: 'Revoke current JWT token',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Token added to revocation list' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get authenticated operator profile',
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Authenticated user details' },
        },
      },
    },
    '/api/students': {
      get: {
        tags: ['Students'],
        summary: 'List students with search, filtering, sorting, and pagination',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'department', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'probation', 'graduated', 'on_leave'] } },
          { name: 'year', in: 'query', schema: { type: 'integer' } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['full_name', 'gpa', 'attendance', 'year', 'created_at', 'student_id'] } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['ASC', 'DESC'] } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: {
          200: { description: 'Paginated student records' },
        },
      },
      post: {
        tags: ['Students'],
        summary: 'Enroll a new student (admin or registrar)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['full_name', 'email', 'phone', 'department', 'course', 'year'],
                properties: {
                  student_id: { type: 'string', example: 'NP-2026-105' },
                  full_name: { type: 'string', example: 'Avery Morales' },
                  email: { type: 'string', format: 'email', example: 'avery.morales@newpart.edu' },
                  phone: { type: 'string', example: '+1-415-890-2301' },
                  department: { type: 'string', example: 'Computer Science' },
                  course: { type: 'string', example: 'B.S. Distributed Systems' },
                  year: { type: 'integer', example: 2 },
                  attendance: { type: 'number', example: 96.5 },
                  gpa: { type: 'number', example: 3.78 },
                  status: { type: 'string', enum: ['active', 'probation', 'graduated', 'on_leave'] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Student created and logged in audit trail' },
          401: { description: 'Authentication required' },
          403: { description: 'Insufficient role' },
        },
      },
    },
    '/api/students/export': {
      get: {
        tags: ['Students'],
        summary: 'Export student records as CSV or JSON',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'format', in: 'query', schema: { type: 'string', enum: ['csv', 'json'], default: 'csv' } },
          { name: 'department', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'CSV or JSON export payload' },
        },
      },
    },
    '/api/students/{id}': {
      get: {
        tags: ['Students'],
        summary: 'Get student profile, achievements, and audit history',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Student detail record' },
          404: { description: 'Student not found' },
        },
      },
      put: {
        tags: ['Students'],
        summary: 'Update student record (admin, registrar, or faculty)',
        security: [{ BearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Student updated and logged' },
        },
      },
      delete: {
        tags: ['Students'],
        summary: 'Soft-delete student record (admin only; pass ?hard=true to purge)',
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'hard', in: 'query', schema: { type: 'boolean', default: false } },
        ],
        responses: {
          200: { description: 'Student soft-deleted' },
        },
      },
    },
    '/api/students/{id}/restore': {
      post: {
        tags: ['Students'],
        summary: 'Restore a soft-deleted student record (admin only)',
        security: [{ BearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Student restored' },
        },
      },
    },
    '/api/analytics/dashboard': {
      get: {
        tags: ['Analytics & Insights'],
        summary: 'Aggregate ERP KPIs, GPA/attendance averages, and department breakdown',
        responses: { 200: { description: 'Dashboard metrics' } },
      },
    },
    '/api/rankings': {
      get: {
        tags: ['Analytics & Insights'],
        summary: 'Top Performers and Attendance Leaders rankings',
        parameters: [
          { name: 'department', in: 'query', schema: { type: 'string' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 5 } },
        ],
        responses: { 200: { description: 'Cohort rankings' } },
      },
    },
    '/api/insights': {
      get: {
        tags: ['Analytics & Insights'],
        summary: 'Attendance warnings, top departments, and cohort performance trends',
        responses: { 200: { description: 'Institutional insights' } },
      },
    },
    '/api/departments': {
      get: {
        tags: ['ERP Modules'],
        summary: 'List all university departments with enrollment statistics',
        responses: { 200: { description: 'Departments list' } },
      },
      post: {
        tags: ['ERP Modules'],
        summary: 'Create a department (admin only)',
        security: [{ BearerAuth: [] }],
        responses: { 201: { description: 'Department created' } },
      },
    },
    '/api/achievements': {
      get: {
        tags: ['ERP Modules'],
        summary: 'List student achievement badges',
        parameters: [
          {
            name: 'badge_type',
            in: 'query',
            schema: {
              type: 'string',
              enum: [
                'Top Performer',
                'Perfect Attendance',
                'Fast Learner',
                'Innovation Champion',
                'Placement Ready',
                'Coding Expert',
              ],
            },
          },
        ],
        responses: { 200: { description: 'Achievements list' } },
      },
      post: {
        tags: ['ERP Modules'],
        summary: 'Award an achievement badge to a student (admin or faculty)',
        security: [{ BearerAuth: [] }],
        responses: { 201: { description: 'Badge awarded' } },
      },
    },
    '/api/activities': {
      get: {
        tags: ['ERP Modules'],
        summary: 'Retrieve paginated audit trail events',
        parameters: [
          { name: 'student_id', in: 'query', schema: { type: 'string' } },
          {
            name: 'action_type',
            in: 'query',
            schema: { type: 'string', enum: ['CREATION', 'UPDATE', 'DELETION', 'RESTORATION', 'ACHIEVEMENT', 'AUTH'] },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        ],
        responses: { 200: { description: 'Audit trail records' } },
      },
    },
    '/api/seed': {
      post: {
        tags: ['System'],
        summary: 'Reset and seed university ERP demo dataset (admin only)',
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: 'Demo data seeded' } },
      },
    },
  },
};
