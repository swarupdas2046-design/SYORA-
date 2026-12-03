import { useContext } from "react";
import { AuthContext } from "../../../context/authContext";
import {
  getMeApi,
  loginApi,
  logoutApi,
  registerApi,
  updateProfileApi,
} from "../services/Authapi";

/**
 * Custom hook encapsulating SYORA authentication state and actions.
 */
const useAuth = () => {
  const {
    user,
    setUser,
    preferences,
    setPreferences,
    refreshPreferences,
    loading,
    setLoading,
  } = useContext(AuthContext);

  const handleRegister = async (userData) => {
    setLoading(true);
    try {
      const response = await registerApi(userData);
      setUser(response.data);
      await refreshPreferences();
      return response.data;
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (userData) => {
    setLoading(true);
    try {
      const response = await loginApi(userData);
      setUser(response.data);
      await refreshPreferences();
      return response.data;
    } finally {
      setLoading(false);
    }
  };

  const handleGetMe = async () => {
    setLoading(true);
    try {
      const res = await getMeApi();
      setUser(res.data);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (updates) => {
    const res = await updateProfileApi(updates);
    setUser(res.data);
    return res.data;
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logoutApi();
      setUser(null);
      setPreferences(null);
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    preferences,
    setPreferences,
    refreshPreferences,
    loading,
    handleRegister,
    handleLogin,
    handleGetMe,
    handleUpdateProfile,
    handleLogout,
  };
};

export default useAuth;
