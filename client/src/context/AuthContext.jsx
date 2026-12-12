import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth.js';
import { tokenStorage } from '../api/client.js';

const AuthContext = createContext(null);

/**
 * Holds the logged-in user for the whole app.
 * On page load, if a token is saved, it asks the API "who am I?" to restore the session.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStorage.get()));

  useEffect(() => {
    if (!tokenStorage.get()) return;
    authApi
      .me()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // The Axios interceptor fires this when the API answers 401.
  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const saveSession = ({ user: loggedInUser, token }) => {
    tokenStorage.set(token);
    setUser(loggedInUser);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (credentials) => saveSession(await authApi.login(credentials)),
      register: async (details) => saveSession(await authApi.register(details)),
      logout,
    }),
    [user, loading, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
