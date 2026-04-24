// ============================================================
// AuthContext — manages login state
// TODO: Replace authenticateWorker() with FastAPI POST /api/workers/login
// ============================================================
import React, { createContext, useContext, useState } from 'react';
import { WORKERS } from '../data/dummyData';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentWorker, setCurrentWorker] = useState(null);

  const login = (workerId, password) => {
    // TODO: API CALL — POST /api/workers/login { worker_id, password }
    const worker = WORKERS.find(
      (w) => w.id === workerId.trim() && w.password === password
    );
    if (worker) {
      setCurrentWorker(worker);
      return { success: true, worker };
    }
    return { success: false, message: 'Invalid Worker ID or Password' };
  };

  const logout = () => setCurrentWorker(null);

  return (
    <AuthContext.Provider value={{ currentWorker, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
