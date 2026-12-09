import React, { useEffect, useState } from 'react';
import AuthContext from './AuthContext';
import { auth } from '../../firebase.init';
import { onAuthStateChanged } from 'firebase/auth';

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [userLoading, setUserLoading] = useState(true)
    useEffect(() => {
        const subscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser)
            setUserLoading(false)
        })
        return () => subscribe()
    }, [])
    console.log(user)
    const value = {
        user,
        userLoading, 

    }
    return (
        <AuthContext value={value} >
            {children}
        </AuthContext>
    );
};

export default AuthProvider;