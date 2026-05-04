import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const extractError = (error) => {
    const data = error.response?.data;
    if (data) {
      if (typeof data === 'string') {
        return { detail: data };
      }
      if (typeof data === 'object') {
        if (data.detail) {
          return { detail: data.detail };
        }
        const messages = Object.entries(data).flatMap(([key, value]) => {
          if (Array.isArray(value)) {
            return value.map((item) => `${key}: ${item}`);
          }
          return `${key}: ${value}`;
        });
        return { detail: messages.join(' ') };
      }
    }
    if (error.message === 'Network Error') {
      return { detail: 'Cannot reach the server. Check that the backend is running and accessible.' };
    }
    return { detail: error.message || 'Request failed' };
  };

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUser(decoded);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } catch (error) {
        console.error('Invalid token:', error);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await axios.post('/api/auth/token/', { username, password });
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.access}`;
      const decoded = jwtDecode(response.data.access);
      setUser(decoded);
      return true;
    } catch (error) {
      if (error.response?.status === 401) {
        return false;
      }
      throw extractError(error);
    }
  };

  const register = async (username, email, password, phone) => {
    try {
      await axios.post('/api/auth/register/', { username, email, password, phone });
      // After registration, login automatically
      return await login(username, password);
    } catch (error) {
      throw extractError(error);
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
