import React from 'react'
import useAuth from '../../features/auth/hooks/useAuth';

const ProtectedMainLayout = () => {

    const { user, loading } = useAuth();

    if (loading) {
        return <div>Loading...</div>;
    }
    if (!user) {
        return <div>You are not authorized to view this page. Please log in.</div>;
    }

    return (
    <>
        
    </>
  )
}

export default ProtectedMainLayout