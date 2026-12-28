import { memo, useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { dynamicIconImports } from "lucide-react/dynamic";
import { reactIconPackLoaders } from "./reactIconPackLoaders";

const packCache = new Map();
const resolvedIconCache = new Map();

const lucideKeyByPascal = new Map();
for (const kebabKey of Object.keys(dynamicIconImports)) {
    const pascal = kebabKey
        .split("-")
        .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
        .join("");
    if (pascal) {
        lucideKeyByPascal.set(pascal, kebabKey);
        lucideKeyByPascal.set(pascal.toLowerCase(), kebabKey);
    }
}

const getReactIconPack = (pack) => {
    if (!packCache.has(pack)) {
        const loader = reactIconPackLoaders[pack];
        packCache.set(pack, loader ? loader() : Promise.reject(new Error("Unsupported icon pack")));
    }
    return packCache.get(pack);
};

const getLucideName = (iconName) => {
    if (typeof iconName !== "string" || !iconName.trim()) return null;
    const trimmed = iconName.trim();
    if (Object.hasOwn(dynamicIconImports, trimmed)) return trimmed;
    return lucideKeyByPascal.get(trimmed) || lucideKeyByPascal.get(trimmed.toLowerCase()) || null;
};

const LocationIcon = memo(function LocationIcon({
    location,
    iconLibrary,
    iconPack,
    iconName,
    size = 22,
    className = "",
    "aria-hidden": ariaHidden = true,
    ...svgProps
}) {
    const library = location?.iconLibrary ?? iconLibrary;
    const pack = location?.iconPack ?? iconPack;
    const name = location?.iconName ?? iconName;
    const lucideName = library === "lucide" && (!pack || pack === "lucide") ? getLucideName(name) : null;
    const reactPackLoader = library === "react-icons" ? reactIconPackLoaders[pack] : null;
    const requestKey = lucideName
        ? `lucide:${lucideName}`
        : reactPackLoader && typeof name === "string" && name
            ? `react-icons:${pack}:${name}`
            : "fallback";

    const [loadedState, setLoadedState] = useState(() => ({
        key: requestKey,
        component: resolvedIconCache.get(requestKey) || null,
    }));

    useEffect(() => {
        if (requestKey === "fallback") return;
        if (resolvedIconCache.has(requestKey)) return;

        let active = true;

        if (lucideName) {
            dynamicIconImports[lucideName]()
                .then((module) => {
                    const comp = module?.default || null;
                    if (comp) resolvedIconCache.set(requestKey, comp);
                    if (active) setLoadedState({ key: requestKey, component: comp });
                })
                .catch(() => {
                    if (active) setLoadedState({ key: requestKey, component: null });
                });
        } else if (reactPackLoader && typeof name === "string") {
            getReactIconPack(pack)
                .then((module) => {
                    const comp = module?.[name] || null;
                    if (comp) resolvedIconCache.set(requestKey, comp);
                    if (active) setLoadedState({ key: requestKey, component: comp });
                })
                .catch(() => {
                    if (active) setLoadedState({ key: requestKey, component: null });
                });
        }

        return () => {
            active = false;
        };
    }, [requestKey, lucideName, name, pack, reactPackLoader]);

    const cachedIcon = resolvedIconCache.get(requestKey);
    const Icon = cachedIcon || (loadedState.key === requestKey ? loadedState.component : null);

    return Icon ? (
        <Icon size={size} className={className} aria-hidden={ariaHidden} focusable="false" {...svgProps} />
    ) : (
        <MapPin size={size} className={className} aria-hidden={ariaHidden} focusable="false" {...svgProps} />
    );
});

export default LocationIcon;
