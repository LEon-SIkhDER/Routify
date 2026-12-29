import { useQuery } from '@tanstack/react-query';
import React, { useContext } from 'react';
import AuthContext from '../Context/AuthContext';
import axiosInstance from '../utils/axiosInstance';

const useUser = () => {

    const { user: firebaseUser, userLoading: firebaseUserLoading } = useContext(AuthContext)

    const { data: user, isLoading: userLoading } = useQuery({
        queryKey: ['user', firebaseUser?.email],
        queryFn: async () => {
            const { data: result } = await axiosInstance.get(`/user?email=${encodeURIComponent(firebaseUser.email)}`)
            return result
        },
        enabled: Boolean(firebaseUser?.email) && !firebaseUserLoading
    })
    return {
        user,
        userLoading
    }
};

export default useUser;