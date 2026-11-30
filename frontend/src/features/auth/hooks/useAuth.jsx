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
    console.log("Register User Data :--->",data);

    setUser(data);
    setLoading(false);
  };

  const handleLogin = async (userData) => {
    setLoading(true);
    const data = await loginApi(userData);
    console.log("Login User Data :--->",data);
    
    setUser(data);
    setLoading(false);
  };

  const handleGetMe = async () => {
    setLoading(true);
    const res = await getMeApi();
    console.log("Current User Data :--->",res.data);
    setUser(res.data);
    
    setLoading(false);
  };

  const handleLogout = async () => {
    setLoading(true);
    await logoutApi();
    setUser(null);
    setLoading(false);
  };

    // useEffect(() => {
    //     handleGetMe();
    // }, [])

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
