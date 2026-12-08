import { createContext, useCallback, useMemo, useState } from 'react';
import { loginUserApi, registerPatientApi } from '../services/api';

const TOKEN_KEY = 'medislot_token';
const USER_KEY = 'medislot_user';

export const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Provides { user, token, role } plus login() and logout() across the app.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(() => readStoredUser());

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const response = await loginUserApi({ email, password });
      const { token: jwtToken, user: userData } = response.data;
      saveSession(jwtToken, userData);
      return userData;
    },
    [saveSession]
  );

  const registerPatient = useCallback(
    async ({ name, email, password, phone }) => {
      await registerPatientApi({ name, email, password, phone });
      const loggedInUser = await login(email, password);
      return loggedInUser;
    },
    [login]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken('');
    setUser(null);
  }, []);

  const role = user?.role || null;

  const value = useMemo(
    () => ({
      user,
      token,
      role,
      isAuthenticated: Boolean(token && user),
      isPatient: role === 'patient',
      isDoctor: role === 'doctor',
      login,
      registerPatient,
      logout,
    }),
    [user, token, role, login, registerPatient, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
