import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../utils/axiosInstance';
import { useContext } from 'react';
import AuthContext from '../Context/AuthContext';

const useOwners = () => {
    const { user, userLoading } = useContext(AuthContext)
    const { data: owners = [], isLoading: ownersLoading } = useQuery({
        queryKey: ["owners", user?.email],
        queryFn: async () => {
            const { data: result } = await axiosInstance.get(`/owners?email=${user.email}`)
            return result
        },
        enabled: !!user?.email && !userLoading
    })
    return { owners, ownersLoading }
};

export default useOwners;