import { useQuery } from "@tanstack/react-query";
import AddMap from "./AddLocation";
import { MapPin } from "lucide-react";
import LocationCard from "./LocationCard";
import { useContext } from "react";
import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

const Location = () => {
    const { user, userLoading } = useContext(AuthContext)


    const { data: locationData = {}, refetch } = useQuery({
        queryKey: ["location", user.email],
        queryFn: async () => {
            const { data: result } = await axiosInstance.get(`/locations?email=${user.email}`)
            return result
        },
        enabled: !!user || !userLoading
    })
    const locations = locationData.result || []
    console.log(locations)

    return (
        // <div className="min-h-dvh flex items-center justify-center px-4 pt-10 pb-28 bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
        <div className="p-1">
            <AddMap refetch={refetch}></AddMap>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 mt-5">
                {locations.map(location => (
                    <LocationCard key={location._id} location={location} />
                ))}
            </div>
        </div>
        // </div>
    );
};

export default Location;
