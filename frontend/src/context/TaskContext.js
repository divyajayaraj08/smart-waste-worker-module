// ============================================================
// TaskContext — manages task state and overflow notification simulation
// TODO: Replace dummy data with FastAPI endpoints
// ============================================================
import React, { createContext, useContext, useState, useCallback } from 'react';
import { INITIAL_TASKS, BIN_LEVELS } from '../data/dummyData';

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [notifications, setNotifications] = useState([]);

  // ─── Accept a task ───────────────────────────────────────────
  // TODO: API CALL — POST /api/tasks/{task_id}/accept
  const acceptTask = useCallback((taskId) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.task_id === taskId ? { ...t, status: 'in_progress' } : t
      )
    );
  }, []);

  // ─── Complete a task ────────────────────────────────────────
  // TODO: API CALL — POST /api/tasks/{task_id}/complete
  const completeTask = useCallback((taskId) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.task_id === taskId ? { ...t, status: 'completed' } : t
      )
    );
  }, []);

  // ─── Simulate bin overflow alert ────────────────────────────
  // TODO: Replace with Firebase Cloud Messaging (FCM) push notification
  // TODO: Backend will push via WebSocket /ws/alerts when bin >= 80%
  const simulateOverflowAlert = useCallback(() => {
    // TODO: API CALL — GET /api/bins/levels → filter level >= 80
    const overflowBins = BIN_LEVELS.filter((b) => b.level >= 80);

    overflowBins.forEach((bin) => {
      const newTaskId = `T-OVF-${bin.binId}-${Date.now()}`;
      const alreadyExists = tasks.some(
        (t) => t.binId === bin.binId && t.status !== 'completed'
      );
      if (alreadyExists) return;

      const newTask = {
        task_id: newTaskId,
        type: 'emergency',
        location: bin.location,
        binId: bin.binId,
        priority: 'high',
        status: 'pending',
        description: `🚨 Bin level at ${bin.level}% — OVERFLOW IMMINENT. Immediate collection required.`,
        reportedAt: new Date().toISOString(),
        isNew: true,
      };

      setTasks((prev) => [newTask, ...prev]);
      setNotifications((prev) => [
        {
          id: newTaskId,
          message: `🚨 Bin nearly full at ${bin.location} (${bin.level}%)`,
          taskId: newTaskId,
          timestamp: new Date(),
        },
        ...prev,
      ]);
    });
  }, [tasks]);

  // ─── Auto-trigger after delay (realistic demo) ──────────────
  const scheduleAutoAlert = useCallback((delayMs = 5000) => {
    setTimeout(() => {
      simulateOverflowAlert();
    }, delayMs);
  }, [simulateOverflowAlert]);

  const clearNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        notifications,
        acceptTask,
        completeTask,
        simulateOverflowAlert,
        scheduleAutoAlert,
        clearNotification,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => useContext(TaskContext);
