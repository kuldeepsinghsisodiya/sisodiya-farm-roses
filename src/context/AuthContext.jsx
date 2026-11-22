import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchCustomerProfile } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('sfr_customer_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('sfr_customer_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  // Sync / verify customer session on mount
  useEffect(() => {
    if (token) {
      fetchCustomerProfile(token)
        .then((profile) => {
          if (profile) {
            setUser(profile);
            localStorage.setItem('sfr_customer_user', JSON.stringify(profile));
          }
        })
        .catch(() => {
          // Token invalid or expired
          logout();
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [token]);

  const login = (jwtToken, userData) => {
    setToken(jwtToken);
    setUser(userData);
    localStorage.setItem('sfr_customer_token', jwtToken);
    localStorage.setItem('sfr_customer_user', JSON.stringify(userData));
  };

  const register = (jwtToken, userData) => {
    login(jwtToken, userData);
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('sfr_customer_token');
    localStorage.removeItem('sfr_customer_user');
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('sfr_customer_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isLoading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
