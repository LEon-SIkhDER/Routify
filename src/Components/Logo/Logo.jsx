import { Route } from "lucide-react";

const Logo = ({ className = "" }) => {
    return (
        <div className={`inline-flex items-center gap-1.5 text-lg font-bold tracking-tight ${className}`.trim()}>
            <Route className="w-5 h-5 text-[#047857] dark:text-[#34D399]" strokeWidth={2.25} />
            <span className="text-[#0F172A] dark:text-[#F1F5F9]">
                Rout<span className="text-[#047857] dark:text-[#34D399]">ify</span>
            </span>
        </div>
    );
};

export default Logo;
