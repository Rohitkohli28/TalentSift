import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

/**
 * Auth Context Provider — manages user authentication state.
 * Supports both HR and Candidate roles.
 * Stores token and user info in localStorage for persistence.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  /**
   * Login with email and password.
   * @param {String} email
   * @param {String} password
   * @returns {Object} User data with role
   */
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  /**
   * Register a new user with role selection.
   * @param {String} name
   * @param {String} email
   * @param {String} password
   * @param {String} role - 'hr' or 'candidate'
   * @param {String} phone - Optional (for candidates)
   * @param {String} company - Optional (for HR)
   * @returns {Object} User data
   */
  const register = async (name, email, password, role, phone = '', company = '') => {
    const { data } = await api.post('/auth/register', {
      name, email, password, role, phone, company,
    });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  /** Logout — clear stored data */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  /** Check if user has a specific role */
  const isHR = user?.role === 'hr';
  const isCandidate = user?.role === 'candidate';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isHR, isCandidate }}>
      {children}
    </AuthContext.Provider>
  );
};

/** Hook to access auth context */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
