# ♻️ Smart Waste Management System (Worker Module)

This repository contains the **Worker Module** for a Smart Waste Management System. It is designed to help sanitary workers manage collection tasks efficiently, respond to emergency overflow alerts, and track their daily routes.

---

## 🚀 Key Features

*   **👤 Worker Authentication**: Secure login system (currently using demo credentials).
*   **📊 Task Management**: Integrated dashboard for tracking **Emergency (Overflow)** and **Routine (Daily)** collection tasks.
*   **🚨 Bin Overflow Alerts**: Real-time simulation of bin levels. Automatically triggers alerts and assigns emergency tasks when bin levels reach **80%**.
*   **📋 Task Completion System**: End-to-end task workflow (Accept → In Progress → Complete) with status updates.
*   **📱 Modern UI**: Premium, high-fidelity React Native interface with color-coded status tracking.

---

## 🛠️ Tech Stack

*   **Frontend**: React Native (Expo)
*   **Backend**: Python FastAPI (Future integration ready)
*   **Styling**: Vanilla CSS (React Native StyleSheet)
*   **State Management**: React Context API

---

## 📁 Project Structure

*   **/frontend**: React Native application code.
*   **/backend**: Python FastAPI backend (Simulated/Stubbed for real-time logic).
*   **/docs**: Documentation and architecture notes.

---

## ⚙️ Setup Instructions

### Frontend
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   npx expo start
   ```

### Backend
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install Python requirements:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server:
   ```bash
   uvicorn main:app --reload
   ```

---

## 🔬 Demo Credentials
| Role | Worker ID | Password |
|------|-----------|----------|
| Sanitary Worker | `W001` | `pass123` |

---

## 🔮 Future Scope
*   **Firebase Integration**: Push notifications and real-time database.
*   **GPS Tracking**: Real-time location tracking for bins and workers.
*   **Image Evidence**: Uploading photos after task completion for verification.
*   **AI Routing**: Optimizing collection routes based on bin levels.

---

### 👨‍💻 Developed by
[Divya Jayaraj](https://github.com/divyajayaraj08)
