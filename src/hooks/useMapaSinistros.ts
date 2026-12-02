import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { getApiErrorMessage } from "../Services/Api";
import {
    buscarSinistrosNoMapa,
    type MapaBounds,
    type SinistroMapa,
    type SinistroMapaFilters,
} from "../Services/SinistroMapaService";

const FETCH_AREA_MARGIN = 0.25;

type MapData = {
    sinistros: SinistroMapa[];
    bounds: MapaBounds;
    filtersKey: string;
};

function expandBounds(bounds: MapaBounds): MapaBounds {
    const latitudeMargin = (bounds.maxLatitude - bounds.minLatitude) * FETCH_AREA_MARGIN;
    const longitudeMargin = (bounds.maxLongitude - bounds.minLongitude) * FETCH_AREA_MARGIN;

    return {
        minLatitude: Math.max(-90, bounds.minLatitude - latitudeMargin),
        maxLatitude: Math.min(90, bounds.maxLatitude + latitudeMargin),
        minLongitude: bounds.minLongitude - longitudeMargin,
        maxLongitude: bounds.maxLongitude + longitudeMargin,
    };
}

function containsBounds(outer: MapaBounds, inner: MapaBounds): boolean {
    return outer.minLatitude <= inner.minLatitude
        && outer.maxLatitude >= inner.maxLatitude
        && outer.minLongitude <= inner.minLongitude
        && outer.maxLongitude >= inner.maxLongitude;
}

function areBoundsEqual(first: MapaBounds, second: MapaBounds): boolean {
    return first.minLatitude === second.minLatitude
        && first.maxLatitude === second.maxLatitude
        && first.minLongitude === second.minLongitude
        && first.maxLongitude === second.maxLongitude;
}

function getFiltersKey(filters: SinistroMapaFilters): string {
    const filterEntries = Object.entries(filters)
        .filter(([, value]) => value !== undefined)
        .sort(([firstKey], [secondKey]) => firstKey.localeCompare(secondKey));

    return JSON.stringify(filterEntries);
}

export function useMapaSinistros(filters: SinistroMapaFilters) {
    const [bounds, setViewportBounds] = useState<MapaBounds | null>(null);
    const [data, setData] = useState<MapData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const filtersKey = getFiltersKey(filters);

    const setBounds = useCallback((nextBounds: MapaBounds) => {
        setViewportBounds((currentBounds) =>
            currentBounds && areBoundsEqual(currentBounds, nextBounds)
                ? currentBounds
                : nextBounds
        );
    }, []);

    useEffect(() => {
        if (!bounds) return;

        if (
            data?.filtersKey === filtersKey
            && containsBounds(data.bounds, bounds)
        ) {
            setError(null);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        let isCurrentRequest = true;
        const requestBounds = expandBounds(bounds);

        setError(null);
        setLoading(true);

        buscarSinistrosNoMapa(requestBounds, filters, controller.signal)
            .then((results) => {
                if (isCurrentRequest) {
                    setData({ sinistros: results, bounds: requestBounds, filtersKey });
                }
            })
            .catch((requestError: unknown) => {
                if (isCurrentRequest && !axios.isCancel(requestError)) {
                    setError(getApiErrorMessage(
                        requestError,
                        "Não foi possível carregar os sinistros desta área. Tente novamente."
                    ));
                }
            })
            .finally(() => {
                if (isCurrentRequest) setLoading(false);
            });

        return () => {
            isCurrentRequest = false;
            controller.abort();
        };
    }, [bounds, data, filters, filtersKey]);

    const hasCurrentFilterData = data?.filtersKey === filtersKey;

    return {
        sinistros: hasCurrentFilterData ? data.sinistros : [],
        loading,
        hasLoaded: hasCurrentFilterData,
        error,
        bounds,
        setBounds,
    };
}
