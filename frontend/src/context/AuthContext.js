import React, { createContext, useCallback, useEffect, useState } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('userInfo');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const saved = localStorage.getItem('userInfo');
    if (!saved) {
      setUser(null);
      return null;
    }
    const parsed = JSON.parse(saved);
    const { data } = await api.get('/auth/profile');
    const merged = { ...data, token: parsed.token };
    localStorage.setItem('userInfo', JSON.stringify(merged));
    setUser(merged);
    return merged;
  }, []);

  useEffect(() => {
    const verifySession = async () => {
      try {
        const saved = localStorage.getItem('userInfo');
        if (saved) {
          await refreshProfile();
        }
      } catch (err) {
        if (err.response && err.response.status === 401) {
          localStorage.removeItem('userInfo');
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, updateProfile, refreshProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { AuthContext, AuthProvider };
