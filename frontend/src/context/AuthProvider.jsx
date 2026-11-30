import { createContext, useEffect, useState } from "react"
import { getMeApi } from "../features/auth/services/Authapi"

export const AuthContext = createContext()
const AuthProvider = ({children}) => {

const [user, setUser] = useState(null)
const [loading, setLoading] = useState(true)

useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await getMeApi();
        setUser(res.data);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);
    
  return <AuthContext.Provider value={{user, setUser, loading, setLoading}}>
    {children}
    </AuthContext.Provider>
}

export default AuthProvider