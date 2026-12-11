import { Home, Map, User } from "lucide-react";
import { useContext } from "react";
import { NavLink } from "react-router";
import AuthContext from "../../Context/AuthContext";

const Navbar = () => {
    const { user } = useContext(AuthContext)
    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 w-full max-w-4xl mx-auto p-2">
            <div className="flex items-center justify-between gap-1 rounded-2xl bg-white/95 dark:bg-[#111C2E]/95 backdrop-blur-md border border-[#E2E8F0] dark:border-[#334155] shadow-md p-1">
                <NavLink to="/" end className="flex flex-col items-center justify-center gap-1 flex-1 py-2.5 px-3 rounded-xl text-xs text-[#64748B] dark:text-[#CBD5E1] font-medium hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1B2942]/60 transition-all">
                    <Home className="w-5 h-5" strokeWidth={2} />
                    {/* <span>Home</span> */}
                </NavLink>
                <NavLink to="/location" className="flex flex-col items-center justify-center gap-1 flex-1 py-2.5 px-3 rounded-xl text-xs text-[#64748B] dark:text-[#CBD5E1] font-medium hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1B2942]/60 transition-all">
                    <Map className="w-5 h-5" strokeWidth={2} />
                    {/* <span>Map</span> */}
                </NavLink>
                <NavLink to="/profile" className="flex flex-col items-center justify-center gap-1 flex-1 py-2.5 px-3 rounded-xl text-xs text-[#64748B] dark:text-[#CBD5E1] font-medium hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1B2942]/60 transition-all">
                    {
                        user?.photoURL ?
                            <img src={user.photoURL} className="h-6 w-6 rounded-full border border-gray-200" alt="" />
                            :
                            <User className="w-5 h-5" strokeWidth={2} />
                    }
                    {/* <span>Profile</span> */}
                </NavLink>
            </div>
        </nav>
    );
};

export default Navbar;
