// ============================================================
// DUMMY DATA — Replace these with FastAPI calls when backend is ready
// All API integration points are marked with: // TODO: API CALL
// ============================================================

export const WORKERS = [
  {
    id: 'W001',
    password: 'pass123',
    name: 'Ramesh Kumar',
    zone: 'Zone A - MG Road',
    avatar: '👷',
    phone: '+91 98765 43210',
  },
  {
    id: 'W002',
    password: 'pass456',
    name: 'Suresh Patel',
    zone: 'Zone B - Anna Nagar',
    avatar: '👷',
    phone: '+91 98765 43211',
  },
  {
    id: 'W003',
    password: 'pass789',
    name: 'Priya Sharma',
    zone: 'Zone C - Koramangala',
    avatar: '👷',
    phone: '+91 98765 43212',
  },
];

export const INITIAL_TASKS = [
  {
    task_id: 'T001',
    type: 'emergency',
    location: 'MG Road, Bin #12',
    binId: 'BIN-012',
    priority: 'high',
    status: 'pending',
    description: 'Bin overflow reported by sensor. Immediate action required.',
    reportedAt: '2026-04-24T06:30:00Z',
    assignedTo: 'W001',
  },
  {
    task_id: 'T002',
    type: 'routine',
    location: 'Park Street, Bin #7',
    binId: 'BIN-007',
    priority: 'medium',
    status: 'pending',
    description: 'Scheduled daily collection.',
    reportedAt: '2026-04-24T07:00:00Z',
    assignedTo: 'W001',
  },
  {
    task_id: 'T003',
    type: 'routine',
    location: 'Gandhi Nagar, Bin #3',
    binId: 'BIN-003',
    priority: 'medium',
    status: 'pending',
    description: 'Scheduled daily collection.',
    reportedAt: '2026-04-24T07:15:00Z',
    assignedTo: 'W001',
  },
  {
    task_id: 'T004',
    type: 'emergency',
    location: 'Market Square, Bin #21',
    binId: 'BIN-021',
    priority: 'high',
    status: 'completed',
    description: 'Bin overflow — resolved by previous shift.',
    reportedAt: '2026-04-24T05:00:00Z',
    assignedTo: 'W001',
  },
];

export const BIN_LEVELS = [
  { binId: 'BIN-001', location: 'Central Park', level: 45 },
  { binId: 'BIN-002', location: 'Bus Stand', level: 72 },
  { binId: 'BIN-003', location: 'Gandhi Nagar', level: 60 },
  { binId: 'BIN-004', location: 'Nehru Street', level: 88 }, // ← triggers alert
  { binId: 'BIN-005', location: 'Old Market', level: 30 },
  { binId: 'BIN-OVERFLOW', location: 'City Junction, Bin #33', level: 95 }, // ← overflow demo
];

// ============================================================
// Future API endpoints (FastAPI) — swap dummy data for these
// ============================================================
// GET  /api/workers/login        → authenticate worker
// GET  /api/tasks?worker_id=     → fetch tasks for worker
// POST /api/tasks/{id}/accept    → accept a task
// POST /api/tasks/{id}/complete  → mark task complete
// GET  /api/bins/levels          → get real-time bin levels
// WS   /ws/alerts                → WebSocket for live overflow alerts
