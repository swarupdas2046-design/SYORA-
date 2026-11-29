import { useContext, useEffect } from "react";
import { AuthContext } from "../../../context/AuthProvider";
import {
  getMeApi,
  loginApi,
  logoutApi,
  registerApi,
} from "../services/Authapi";


const useAuth = () => {
  const { user, setUser, loading, setLoading } = useContext(AuthContext);

  const handleRegister = async (userData) => {
    setLoading(true);
    const data = await registerApi(userData);
    setUser(data.user);
    setLoading(false);
  };

  const handleLogin = async (userData) => {
    setLoading(true);
    const data = await loginApi(userData);
    setUser(data.user);
    setLoading(false);
  };

  const handleGetMe = async () => {
    setLoading(true);
    const data = await getMeApi();
    setUser(data.user);
    setLoading(false);
  };

  const handleLogout = async () => {
    setLoading(true);
    await logoutApi();
    setUser(null);
    setLoading(false);
  };

    useEffect(() => {
        handleGetMe();
    }, [])

  return {
    user,
    loading,
    handleRegister,
    handleLogin,
    handleGetMe,
    handleLogout,
  };
};

export default useAuth;
