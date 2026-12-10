import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../utils/axiosInstance';

const useOwners = () => {
    const { data: owners, isLoading:ownersLoading } = useQuery({
        queryKey: ["owners"],
        queryFn: async () => {
            const { data: result } = await axiosInstance.get(`/owners`)
            return result
        }
    })
    return { owners, ownersLoading }
};

export default useOwners;