import { useQuery } from "@tanstack/react-query";
import AddMap from "./AddLocation";
import { MapPin, Search, X } from "lucide-react";
import LocationCard from "./LocationCard";
import { useContext, useState } from "react";
import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

const Location = () => {
    const { user, userLoading } = useContext(AuthContext)

    const [search, setSearch] = useState()

    const { data: locationData = {}, refetch } = useQuery({
        queryKey: ["locations", user.email, search],
        queryFn: async () => {
            const { data: result } = await axiosInstance.get(`/locations?email=${user.email}&locationName=${search || ""}`)
            return result
        },
        enabled: !!user || !userLoading
    })
    const locations = locationData.result || []
    console.log(locations)

    return (
        <div className="px-1 py-2 ">
            <AddMap refetch={refetch}></AddMap>
            <div className={`relative w-full mt-5`}>
                <Search
                    size={18}
                    className="absolute left-3.5  top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8] pointer-events-none"
                />

                <input
                    onChange={(e) => setSearch(e.target.value)}
                    type="text"
                    placeholder="search"
                    className="w-full h-11 rounded-xl border border-[#E2E8F0] dark:border-[#334155]
                bg-white dark:bg-[#111C2E]
                pl-10 pr-10
                text-sm text-[#0F172A] dark:text-[#F1F5F9]
                placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B]
                outline-none transition-all
                focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15"
                />

                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch()}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8] cursor-pointer"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-5 mt-5 pb-20">
                {locations.map(location => (
                    <LocationCard key={location._id} location={location} />
                ))}
            </div>
        </div>
    );
};

export default Location;
