import { createContext, useEffect, useState } from "react"

export const AuthContext = createContext()
const AuthProvider = ({children}) => {

const [user, setUser] = useState(null)
const [loading, setLoading] = useState(false)

useEffect(() => {
    if (user) {
        console.log("User is logged in:---->", user);
    }
}, [user]);
    
  return <AuthContext.Provider value={{user, setUser, loading, setLoading}}>
    {children}
    </AuthContext.Provider>
}

export default AuthProvider