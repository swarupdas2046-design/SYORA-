import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import { getMeApi } from "../features/auth/services/Authapi";
import { getPreferencesApi } from "../services/musicApi";

/**
 * Provides authenticated user state and Personal Music DNA preferences
 * across the entire SYORA React tree.
 */
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshPreferences = useCallback(async () => {
    try {
      const prefs = await getPreferencesApi();
      setPreferences(prefs);
      return prefs;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await getMeApi();
        setUser(res.data);
        await refreshPreferences();
      } catch {
        setUser(null);
        setPreferences(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, [refreshPreferences]);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        preferences,
        setPreferences,
        refreshPreferences,
        loading,
        setLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
