import { useQuery } from "@tanstack/react-query";
import AddMap from "./AddLocation";
import { MapPin, Plus, Search, X } from "lucide-react";
import LocationCard from "./LocationCard";
import { useContext, useEffect, useRef, useState } from "react";
import AuthContext from "../../Context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import useOwners from "../../Hooks/useOwners";
import LocationSearch from "./LocationSearch";
import NoResultFound from "../../Components/NoResultFound/NoResultFound";
import NoDataAdded from "../../Components/NoDataAdded/NoDataAdded";
import { AnimatePresence, motion as Motion } from "motion/react";

const FloatingAddButton = ({ onClick }) => {
    const [showAddButton, setShowAddButton] = useState(false);

    useEffect(() => {
        let lastScrollY = window.scrollY;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY < 80) {
                setShowAddButton(false);
                lastScrollY = currentScrollY;
                return;
            }

            const diff = currentScrollY - lastScrollY;

            if (diff > 0) {
                setShowAddButton(false);
                lastScrollY = currentScrollY;
            } else if (diff < -2) {
                setShowAddButton(true);
                lastScrollY = currentScrollY;
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <AnimatePresence>
            {showAddButton && (
                <Motion.button
                    key="floating-add-location"
                    type="button"
                    onClick={onClick}
                    initial={{ y: -24, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -24, opacity: 0 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    whileTap={{ scale: 0.96 }}
                    className="fixed top-3 right-3 z-40 inline-flex items-center gap-2 rounded-xl bg-linear-to-b from-[#34D399] to-[#10B981] px-4 py-2.5 text-sm font-semibold text-[#0b1220] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_16px_-4px_rgba(52,211,153,0.5)] cursor-pointer"
                >
                    <Plus className="w-4 h-4" strokeWidth={2.5} />
                    Add Location
                </Motion.button>
            )}
        </AnimatePresence>
    );
};

const Location = () => {
    const { user, userLoading } = useContext(AuthContext)

    const [search, setSearch] = useState("")
    const [owner, setOwner] = useState("")

    const { owners, ownersLoading } = useOwners()
    console.log(owners)


    const { data: locationData = {}, isLoading, refetch } = useQuery({
        queryKey: ["locations", user?.email, search, owner],
        queryFn: async () => {
            const { data: result } = await axiosInstance.get(`/locations?email=${user.email}&locationName=${search || ""}&owner=${owner || ""}`)
            return result
        },
        enabled: !!user || !userLoading
    })

    const locations = locationData.result || [...Array(10)]
    // const locations = [...Array(10)]
    console.log(locations)
    const timeOutId = useRef()
    const handleSearch = (e) => {
        clearTimeout(timeOutId.current)
        timeOutId.current = setTimeout(() => {
            setSearch(e.target.value)
        }, 300);
    }

    const addModalRef = useRef()

    return (
        <div className="px-1 py-2 relative ">


            <FloatingAddButton onClick={() => addModalRef.current?.showModal()} />


            <AddMap refetch={refetch} modalRef={addModalRef}></AddMap>
            <div className="flex gap-2 items-end">
                <LocationSearch setSearch={setSearch} handleSearch={handleSearch} search={search}></LocationSearch>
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

            {
                locations.length > 0 &&
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-5 mt-5 pb-20">
                    {locations.map(location => (
                        <LocationCard key={location?._id || location} location={location} loading={isLoading} />
                    ))}
                </div>
            }
            {
                locations.length === 0 && (search || owner) &&
                <NoResultFound></NoResultFound>
            }
            {
                locations.length === 0 && (!search || !owner) &&
                <NoDataAdded onAdd={() => addModalRef.current?.showModal()}></NoDataAdded>

            }



        </div>
    );
};

export default Location;
