'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiFetch('/api/auth/me');
      setUser(data.user || null);
      setDoctorProfile(data.doctorProfile || null);
      return data;
    } catch {
      setUser(null);
      setDoctorProfile(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const setSession = useCallback((data) => {
    setUser(data?.user || null);
    setDoctorProfile(data?.doctorProfile || null);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: credentials,
    });
    setUser(data.user || null);
    setDoctorProfile(data.doctorProfile || null);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
    setUser(data.user || null);
    setDoctorProfile(data.doctorProfile || null);
    return data;
  }, []);

  const googleLogin = useCallback(async (credential) => {
    const data = await apiFetch('/api/auth/google', {
      method: 'POST',
      body: { credential },
    });
    setUser(data.user || null);
    setDoctorProfile(data.doctorProfile || null);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setDoctorProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        doctorProfile,
        isLoading,
        login,
        register,
        googleLogin,
        logout,
        refreshSession,
        setSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
