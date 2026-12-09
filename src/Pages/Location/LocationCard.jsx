import { MapPin, ExternalLink } from 'lucide-react';

const LocationCard = ({ location }) => {
    return (
        <div className="group overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] shadow-sm hover:shadow-md transition-all duration-300">

            {/* First Image Only */}
            <div className="relative aspect-[4/3] overflow-hidden bg-[#F1F5F9] dark:bg-[#0B1220]">
                <img
                    src={location.images?.[0]?.image || "/placeholder.png"}
                    alt={location.locationName}
                    className="w-full h-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500"
                />
            </div>

            {/* Card Content */}
            <div className="p-3 sm:p-4 space-y-2">

                <h3 className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] line-clamp-1">
                    {location.locationName}
                </h3>

                <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#CBD5E1] line-clamp-2 min-h-9">
                    {location.description || "No description available."}
                </p>

                <a
                    href={location.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 w-full rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] px-2 py-2.5 text-xs font-semibold text-white dark:text-[#0B1220] transition-colors"
                >
                    <MapPin size={14} />
                    View Map
                    <ExternalLink size={12} />
                </a>

            </div>
        </div>
    );
};

export default LocationCard;