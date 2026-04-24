"""
Smart Waste Management System — FastAPI Backend
================================================
Currently returns DUMMY DATA matching the frontend's dummyData.js format.
Each endpoint is clearly marked so you can replace dummy responses with
real DB queries (SQLAlchemy / PostgreSQL) when ready.

Run with:
    pip install fastapi uvicorn
    uvicorn main:app --reload --port 8000

API Docs (Swagger UI):
    http://localhost:8000/docs
"""

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid

app = FastAPI(
    title="SmartWaste Sanitary Worker API",
    description="Backend for the Sanitary Worker Module — Smart Waste Management System",
    version="1.0.0",
)

# Allow React Native (Expo) dev client to reach this server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # Restrict to your app domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ──────────────────────────────────────────────────────────────
# PYDANTIC SCHEMAS
# ──────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    worker_id: str
    password: str

class TaskStatusUpdate(BaseModel):
    worker_id: str

class CompleteTaskRequest(BaseModel):
    worker_id: str
    photo_url: Optional[str] = None   # Future: Firebase Storage URL

# ──────────────────────────────────────────────────────────────
# DUMMY DATA  — Replace with DB queries
# ──────────────────────────────────────────────────────────────

DUMMY_WORKERS = [
    {"id": "W001", "password": "pass123", "name": "Ramesh Kumar",  "zone": "Zone A - MG Road",      "phone": "+91 98765 43210"},
    {"id": "W002", "password": "pass456", "name": "Suresh Patel",  "zone": "Zone B - Anna Nagar",   "phone": "+91 98765 43211"},
    {"id": "W003", "password": "pass789", "name": "Priya Sharma",  "zone": "Zone C - Koramangala",  "phone": "+91 98765 43212"},
]

DUMMY_TASKS = [
    {
        "task_id": "T001", "type": "emergency", "location": "MG Road, Bin #12",
        "bin_id": "BIN-012", "priority": "high", "status": "pending",
        "description": "Bin overflow reported by sensor. Immediate action required.",
        "reported_at": "2026-04-24T06:30:00Z", "assigned_to": "W001",
    },
    {
        "task_id": "T002", "type": "routine", "location": "Park Street, Bin #7",
        "bin_id": "BIN-007", "priority": "medium", "status": "pending",
        "description": "Scheduled daily collection.",
        "reported_at": "2026-04-24T07:00:00Z", "assigned_to": "W001",
    },
    {
        "task_id": "T003", "type": "routine", "location": "Gandhi Nagar, Bin #3",
        "bin_id": "BIN-003", "priority": "medium", "status": "pending",
        "description": "Scheduled daily collection.",
        "reported_at": "2026-04-24T07:15:00Z", "assigned_to": "W001",
    },
    {
        "task_id": "T004", "type": "emergency", "location": "Market Square, Bin #21",
        "bin_id": "BIN-021", "priority": "high", "status": "completed",
        "description": "Bin overflow — resolved by previous shift.",
        "reported_at": "2026-04-24T05:00:00Z", "assigned_to": "W001",
    },
]

DUMMY_BIN_LEVELS = [
    {"bin_id": "BIN-001", "location": "Central Park",       "level": 45},
    {"bin_id": "BIN-002", "location": "Bus Stand",          "level": 72},
    {"bin_id": "BIN-003", "location": "Gandhi Nagar",       "level": 60},
    {"bin_id": "BIN-004", "location": "Nehru Street",       "level": 88},
    {"bin_id": "BIN-005", "location": "Old Market",         "level": 30},
    {"bin_id": "BIN-OVERFLOW", "location": "City Junction, Bin #33", "level": 95},
]

# In-memory task store (replace with DB)
tasks_db = {t["task_id"]: t for t in DUMMY_TASKS}

# ──────────────────────────────────────────────────────────────
# ROUTES
# ──────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "SmartWaste API is running 🟢"}


# ── Auth ──────────────────────────────────────────────────────

@app.post("/api/workers/login", tags=["Auth"])
def login(req: LoginRequest):
    """
    Authenticate a sanitary worker.
    TODO: Replace with DB lookup + bcrypt password verification.
    TODO: Return a JWT token for protected routes.
    """
    worker = next(
        (w for w in DUMMY_WORKERS if w["id"] == req.worker_id and w["password"] == req.password),
        None,
    )
    if not worker:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Worker ID or Password",
        )
    return {
        "success": True,
        "worker": {k: v for k, v in worker.items() if k != "password"},
        # TODO: "token": create_jwt(worker["id"])
    }


# ── Tasks ─────────────────────────────────────────────────────

@app.get("/api/tasks", tags=["Tasks"])
def get_tasks(worker_id: str):
    """
    Fetch all tasks assigned to a worker.
    TODO: Query DB — SELECT * FROM tasks WHERE assigned_to = worker_id
    """
    worker_tasks = [t for t in tasks_db.values() if t.get("assigned_to") == worker_id]
    return {"tasks": worker_tasks}


@app.post("/api/tasks/{task_id}/accept", tags=["Tasks"])
def accept_task(task_id: str, body: TaskStatusUpdate):
    """
    Worker accepts a pending task.
    TODO: Update DB — UPDATE tasks SET status='in_progress' WHERE task_id=task_id
    """
    task = tasks_db.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task["status"] = "in_progress"
    return {"success": True, "task": task}


@app.post("/api/tasks/{task_id}/complete", tags=["Tasks"])
def complete_task(task_id: str, body: CompleteTaskRequest):
    """
    Worker marks a task as completed.
    TODO: Update DB — UPDATE tasks SET status='completed' WHERE task_id=task_id
    TODO: Handle photo_url — store reference to Firebase Storage image.
    """
    task = tasks_db.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task["status"] = "completed"
    task["completed_at"] = datetime.utcnow().isoformat() + "Z"
    task["photo_url"] = body.photo_url
    return {"success": True, "task": task}


# ── Bin Levels ────────────────────────────────────────────────

@app.get("/api/bins/levels", tags=["Bins"])
def get_bin_levels():
    """
    Return current fill levels for all bins.
    TODO: Replace with IoT sensor DB table or MQTT broker query.
    """
    return {"bins": DUMMY_BIN_LEVELS}


@app.get("/api/bins/overflow", tags=["Bins"])
def get_overflow_bins(threshold: int = 80):
    """
    Return bins at or above the threshold fill level.
    TODO: Subscribe to real-time MQTT / WebSocket stream from IoT devices.
    """
    overflow = [b for b in DUMMY_BIN_LEVELS if b["level"] >= threshold]
    return {"overflow_bins": overflow, "count": len(overflow), "threshold": threshold}


# ── Overflow Alert (Simulation) ───────────────────────────────

@app.post("/api/alerts/overflow", tags=["Alerts"])
def trigger_overflow_alert(worker_id: str, bin_id: str, level: int, location: str):
    """
    Manually trigger an overflow alert (for demo / IoT webhook).
    TODO: Replace with Firebase Cloud Messaging (FCM) push to device token.
    TODO: auto-create emergency task and push to worker's device.
    """
    new_task_id = f"T-OVF-{bin_id}-{uuid.uuid4().hex[:6].upper()}"
    new_task = {
        "task_id": new_task_id,
        "type": "emergency",
        "location": location,
        "bin_id": bin_id,
        "priority": "high",
        "status": "pending",
        "description": f"🚨 Bin level at {level}% — OVERFLOW IMMINENT. Immediate collection required.",
        "reported_at": datetime.utcnow().isoformat() + "Z",
        "assigned_to": worker_id,
        "is_new": True,
    }
    tasks_db[new_task_id] = new_task
    return {
        "success": True,
        "message": f"Alert triggered. Emergency task {new_task_id} created.",
        "task": new_task,
    }
