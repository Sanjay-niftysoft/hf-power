import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Volatile in-memory state for multi-step auth flows
  const [loginChallenge, setLoginChallenge] = useState(null);
  const [resetChallenge, setResetChallenge] = useState(null);
  const [resetVerified, setResetVerified] = useState(false);
  const [prefillEmail, setPrefillEmail] = useState("");
  const [autofillCredentials, setAutofillCredentials] = useState(null);

  const checkSession = useCallback(async () => {
    try {
      const res = await authService.getMe();
      setAdmin(res.admin || null);
    } catch {
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const path = window.location.pathname;
    if (path.includes("/admin") || path.endsWith("/login")) {
      checkSession();
    } else {
      setIsLoading(false);
    }
  }, [checkSession]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setAdmin(null);
      setLoginChallenge(null);
      setResetChallenge(null);
      setResetVerified(false);
      setAutofillCredentials(null);
    }
  }, []);

  const clearAutofillCredentials = useCallback(() => {
    setAutofillCredentials(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        setAdmin,
        isLoading,
        checkSession,
        logout,
        loginChallenge,
        setLoginChallenge,
        resetChallenge,
        setResetChallenge,
        resetVerified,
        setResetVerified,
        prefillEmail,
        setPrefillEmail,
        autofillCredentials,
        setAutofillCredentials,
        clearAutofillCredentials,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
