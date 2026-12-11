import { useQuery } from "@tanstack/react-query";
import AddMap from "./AddLocation";
import { MapPin, Search, X } from "lucide-react";
import LocationCard from "./LocationCard";
import { useContext, useState } from "react";
import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import useOwners from "../../Hooks/useOwners";

const Location = () => {
    const { user, userLoading } = useContext(AuthContext)

    const [search, setSearch] = useState("")
    const [owner, setOwner] = useState("")

    const { owners, ownersLoading } = useOwners()
    console.log(owners)


    const { data: locationData = {}, isLoading, refetch } = useQuery({
        queryKey: ["locations", user.email, search, owner],
        queryFn: async () => {
            const { data: result } = await axiosInstance.get(`/locations?email=${user.email}&locationName=${search || ""}&owner=${owner || ""}`)
            return result
        },
        enabled: !!user || !userLoading
    })

    const locations = locationData.result || [...Array(10)]
    // const locations = [...Array(10)]
    console.log(locations)

    return (
        <div className="px-1 py-2 ">
            <AddMap refetch={refetch}></AddMap>
            <div className="flex gap-2 items-end">

                <div className={`relative w-full  mt-5`}>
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
                {
                    !ownersLoading && owners.length > 0 &&
                    <select
                        onChange={(e) => setOwner(e.target.value)}
                        name="owner"
                        defaultValue=""
                        className="select select-bordered w-full h-11 min-h-11 rounded-xl 
                    border-[#E2E8F0] dark:border-[#334155]
                    bg-white dark:bg-[#111C2E]
                    text-sm text-[#0F172A] dark:text-[#F1F5F9]
                    focus:outline-none focus:border-[#10B981]
                    focus:ring-2 focus:ring-[#10B981]/15 max-w-1/3 "
                    >
                        <option value="">Select owner</option>

                        {owners.map((owner) => (
                            <option key={owner} value={owner}>
                                {owner}
                            </option>
                        ))}
                    </select>
                }
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-5 mt-5 pb-20">
                {locations.map(location => (
                    <LocationCard key={location?._id || location} location={location} loading={isLoading} />
                ))}
            </div>


        </div>
    );
};

export default Location;
