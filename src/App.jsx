import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { getCash, setCash } from './student/cashe';

import LoadingP from './auth/loadingP';
import Login from './auth/login';
import Signup from './auth/signUp';

import AdminApp from './admin/App';
import StudentApp from './student/App';

export default function App() {
  const [user, setUser] = useState(() => getCash('user', null));
  const [token, setToken] = useState(() => getCash('token', null));

  function refreshAuth() {
    setUser(getCash('user', null));
    setToken(getCash('token', null));
  }

  function handleLogout() {
    localStorage.clear();
    setCash('user', null);
    setCash('token', null);
    setUser(null);
    setToken(null);
  }

  const isAuthenticated = Boolean(user && (token || user.token));

  return (
    <BrowserRouter>
      <Routes>
        {/* Login Portal */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <Login yathekaAuth={refreshAuth} />
            )
          }
        />

        {/* Signup Portal */}
        <Route
          path="/signup"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <Signup />
            )
          }
        />
        <Route
            path="/loading"
            element={
                <LoadingP />
            }  
          />

        {/* Protected Home Dashboard (Admin vs Student) */}
        <Route
          path="/*"
          element={
            !isAuthenticated ? (
              <Navigate to="/login" replace />
            ) : user.role === 'admin' ? (
              <AdminApp user={user} onLogout={handleLogout} />
            ) : (
              <StudentApp user={user} onLogout={handleLogout} />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
