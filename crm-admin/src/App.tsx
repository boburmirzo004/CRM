import React, { useState, useEffect } from 'react';
import { AdminProvider } from './hooks/useAdmin';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import './index.css';

interface AdminUser {
  name: string;
  role: string;
  org_type: string;
  avatar: string;
}

const STORAGE_KEY = 'crm_admin_user';

function App() {
  const [user, setUser] = useState<AdminUser | null>(() => {
    // Page refresh bo'lganda localStorage'dan user'ni tiklash
    const token = localStorage.getItem('admin_access_token');
    const saved = localStorage.getItem(STORAGE_KEY);
    if (token && saved) {
      try {
        return JSON.parse(saved) as AdminUser;
      } catch {
        return null;
      }
    }
    return null;
  });

  const handleLoginSuccess = (u: AdminUser) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('admin_refresh_token');
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AdminProvider>
      {!user ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : (
        <AdminLayout loggedInUser={user} onLogout={handleLogout} />
      )}
    </AdminProvider>
  );
}

export default App;
