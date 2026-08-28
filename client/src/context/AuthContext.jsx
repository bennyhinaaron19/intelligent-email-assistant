import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('assistant_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('assistant_token') || null);
  const [gmailConnection, setGmailConnection] = useState(null);
  const [isGoogleConfigured, setIsGoogleConfigured] = useState(true);
  const [isGeminiConfigured, setIsGeminiConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  // Check URL token (e.g. from Google OAuth callback)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      localStorage.setItem('assistant_token', urlToken);
      setToken(urlToken);
      // Clean query params
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem('assistant_token');
    if (!currentToken) {
      setUser(null);
      setGmailConnection(null);
      setLoading(false);
      return;
    }

    try {
      const res = await authApi.getMe();
      if (res.data.success) {
        setUser(res.data.user);
        setGmailConnection(res.data.gmailConnection);
        setIsGoogleConfigured(res.data.isGoogleConfigured);
        setIsGeminiConfigured(res.data.isGeminiConfigured);
        localStorage.setItem('assistant_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error('Failed to load user session:', err);
      // Don't wipe immediately if offline demo
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser, token]);

  const loginWithGoogle = async () => {
    try {
      const res = await authApi.getGoogleAuthUrl();
      if (res.data.configured && res.data.url) {
        window.location.href = res.data.url;
      } else {
        // If not configured, auto prompt demo mode
        await loginAsDemo();
      }
    } catch (err) {
      console.error('Login with google error, falling back to demo:', err);
      await loginAsDemo();
    }
  };

  const loginAsDemo = async () => {
    setLoading(true);
    try {
      const res = await authApi.demoLogin();
      if (res.data.success) {
        localStorage.setItem('assistant_token', res.data.token);
        localStorage.setItem('assistant_user', JSON.stringify(res.data.user));
        setToken(res.data.token);
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      console.error('Demo login error:', err);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('assistant_token');
      localStorage.removeItem('assistant_user');
      setToken(null);
      setUser(null);
      setGmailConnection(null);
    }
  };

  const disconnectGmail = async () => {
    try {
      await authApi.disconnectGmail();
      setGmailConnection(null);
      await refreshUser();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        gmailConnection,
        isGoogleConfigured,
        isGeminiConfigured,
        loading,
        loginWithGoogle,
        loginAsDemo,
        logout,
        refreshUser,
        disconnectGmail
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
