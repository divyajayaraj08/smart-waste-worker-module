# ♻️ SmartWaste — Sanitary Worker Module

A **React Native (Expo)** app for sanitary workers with a **FastAPI** backend (currently using dummy data, ready for real API integration).

---

## 📁 Project Structure

```
WasteManagementApp/
├── App.js                          ← Root: wraps AuthProvider + TaskProvider + Navigator
├── backend/
│   ├── main.py                     ← FastAPI backend (all endpoints)
│   └── requirements.txt
└── src/
    ├── constants/
    │   └── theme.js                ← Design tokens (colors, fonts, spacing)
    ├── context/
    │   ├── AuthContext.js          ← Login state management
    │   └── TaskContext.js          ← Task state + overflow simulation
    ├── data/
    │   └── dummyData.js            ← All dummy data (workers, tasks, bins)
    ├── navigation/
    │   └── AppNavigator.js         ← Stack navigator
    ├── screens/
    │   ├── LoginScreen.js          ← Worker login
    │   ├── DashboardScreen.js      ← Task dashboard + overflow button
    │   └── TaskDetailsScreen.js   ← Task detail + accept/complete flow
    └── components/
        └── TaskCard.js             ← Reusable card with color coding
```

---

## 🚀 Running the App

### Frontend (React Native / Expo)

```bash
cd WasteManagementApp
npm install
npx expo start
```

Then press:
- `a` → Android emulator
- `i` → iOS simulator
- `w` → Web browser
- Scan QR code with **Expo Go** app on your phone

### Backend (FastAPI)

```bash
cd WasteManagementApp/backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Swagger UI: http://localhost:8000/docs

---

## 🔑 Demo Login Credentials

| Worker ID | Password | Name          | Zone              |
|-----------|----------|---------------|-------------------|
| W001      | pass123  | Ramesh Kumar  | Zone A - MG Road  |
| W002      | pass456  | Suresh Patel  | Zone B - Anna Nagar |
| W003      | pass789  | Priya Sharma  | Zone C - Koramangala |

---

## 🎯 Feature Summary

| Feature | Status |
|---|---|
| Login Screen (dummy auth) | ✅ |
| Dashboard with worker info | ✅ |
| Emergency / Routine task sections | ✅ |
| Color-coded task cards (Red/Yellow/Green) | ✅ |
| Active / Off Duty status toggle | ✅ |
| Simulate Overflow Alert button | ✅ |
| Auto-trigger alert after 6 seconds | ✅ |
| Task Details screen | ✅ |
| Accept Task flow | ✅ |
| Complete Task flow with confirmation | ✅ |
| Notification bell with modal | ✅ |
| FastAPI backend (dummy data) | ✅ |

---

## 🔌 Replacing Dummy Data with Real API

Every dummy call is marked with `// TODO: API CALL`. To wire up the FastAPI backend:

### 1. Login (`src/context/AuthContext.js`)
```js
// Replace:
const worker = WORKERS.find(...);

// With:
const res = await fetch('http://YOUR_IP:8000/api/workers/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ worker_id: workerId, password }),
});
const data = await res.json();
```

### 2. Fetch Tasks (`src/context/TaskContext.js`)
```js
// Replace INITIAL_TASKS with:
const res = await fetch(`http://YOUR_IP:8000/api/tasks?worker_id=${workerId}`);
const data = await res.json();
setTasks(data.tasks);
```

### 3. Accept / Complete (`src/context/TaskContext.js`)
```js
await fetch(`http://YOUR_IP:8000/api/tasks/${taskId}/accept`, { method: 'POST', ... });
await fetch(`http://YOUR_IP:8000/api/tasks/${taskId}/complete`, { method: 'POST', ... });
```

### 4. Overflow Alerts (Future)
Replace `setTimeout` with **Firebase Cloud Messaging (FCM)**:
- Register device token on login
- Backend sends FCM push when `bin.level >= 80`
- App handles push via `@react-native-firebase/messaging`

---

## 🎨 Color System

| Color | Meaning |
|-------|---------|
| 🔴 Red (`#E53E3E`) | Emergency tasks |
| 🟡 Amber (`#D97706`) | Routine tasks |
| 🟢 Green (`#2D9E63`) | Completed tasks |
| 🔵 Blue (`#3182CE`) | In Progress |

---

## 🔮 Future Integrations

- [ ] Real FastAPI + PostgreSQL (SQLAlchemy)
- [ ] Firebase Auth (replace dummy login)
- [ ] Firebase Cloud Messaging (real push notifications)
- [ ] IoT sensor integration (MQTT for bin levels)
- [ ] Photo upload on task completion (Firebase Storage)
- [ ] Map view for task locations (React Native Maps)
- [ ] Supervisor admin panel
