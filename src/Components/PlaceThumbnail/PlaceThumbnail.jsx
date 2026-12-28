import { useState } from "react";
import LocationIcon from "../LocationIcon/LocationIcon";

const getThumbImageUrl = (url) => {
    if (!url) return null;
    if (!url.includes("/image/upload/") || url.includes("/image/upload/f_auto")) return url;
    return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_200,c_limit/");
};

const PlaceThumbnail = ({ location }) => {
    const rawUrl = location?.images?.[0]?.image;
    const [failedUrl, setFailedUrl] = useState(null);
    const thumbUrl = rawUrl && failedUrl !== rawUrl ? getThumbImageUrl(rawUrl) : null;

    if (thumbUrl) {
        return (
            <img
                src={thumbUrl}
                alt={location?.locationName || "Place"}
                loading="lazy"
                decoding="async"
                onError={() => setFailedUrl(rawUrl)}
                className="h-9 w-9 shrink-0 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] object-cover dark:border-[#263449] dark:bg-[#0B1220] sm:h-10 sm:w-10"
            />
        );
    }

    return (
        <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#047857] dark:border-[#263449] dark:bg-[#0B1220] dark:text-[#34D399] sm:h-10 sm:w-10"
        >
            <LocationIcon location={location} size={17} />
        </span>
    );
};

export default PlaceThumbnail;
