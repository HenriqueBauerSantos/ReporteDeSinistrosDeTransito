import { useCallback, useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LatLngBounds } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
    DEFAULT_MAP_CENTER,
    OSM_TILE_ATTRIBUTION,
    OSM_TILE_URL,
} from "../../../config/mapConfig";
import {
    type MapaBounds,
    type SinistroMapaFilters,
} from "../../../Services/SinistroMapaService";
import { useMapaSinistros } from "../../../hooks/useMapaSinistros";
import { FiltrosMapa } from "./FiltrosMapa";
import { SinistroMapaMarker } from "./SinistroMapaMarker";
import "./Style.css";

function toMapaBounds(bounds: LatLngBounds): MapaBounds {
    const southWest = bounds.getSouthWest();
    const northEast = bounds.getNorthEast();

    return {
        minLatitude: southWest.lat,
        maxLatitude: northEast.lat,
        minLongitude: southWest.lng,
        maxLongitude: northEast.lng,
    };
}

function ViewportTracker({ onBoundsChange }: { onBoundsChange: (bounds: MapaBounds) => void }) {
    const map = useMap();
    useMapEvents({
        moveend: () => onBoundsChange(toMapaBounds(map.getBounds())),
    });

    useEffect(() => {
        onBoundsChange(toMapaBounds(map.getBounds()));
    }, [map, onBoundsChange]);

    return null;
}

export function MapaSinistros() {
    const [filters, setFilters] = useState<SinistroMapaFilters>({});
    const { sinistros, loading, hasLoaded, error, bounds, setBounds } = useMapaSinistros(filters);
    const handleBoundsChange = useCallback((bounds: MapaBounds) => setBounds(bounds), [setBounds]);
    const visibleSinistros = useMemo(
        () => sinistros.filter((sinistro) => bounds
            && sinistro.latitude >= bounds.minLatitude
            && sinistro.latitude <= bounds.maxLatitude
            && sinistro.longitude >= bounds.minLongitude
            && sinistro.longitude <= bounds.maxLongitude),
        [bounds, sinistros],
    );

    return (
        <main className="sinistros-map-page">
            <h1 className="page-title">Mapa de sinistros</h1>
            <FiltrosMapa onApply={setFilters} />
            <section className="sinistros-map-section" aria-label="Mapa de sinistros">
                <MapContainer
                    center={DEFAULT_MAP_CENTER}
                    zoom={13}
                    scrollWheelZoom
                    className="sinistros-map"
                >
                    <TileLayer
                        attribution={OSM_TILE_ATTRIBUTION}
                        url={OSM_TILE_URL}
                    />
                    <ViewportTracker onBoundsChange={handleBoundsChange} />
                    {sinistros.map((sinistro) => (
                        <SinistroMapaMarker key={sinistro.id} sinistro={sinistro} />
                    ))}
                </MapContainer>
            </section>
            <div className="sinistros-map-status" role="status" aria-live="polite">
                {loading && <p>Carregando sinistros desta área...</p>}
                {error && <p className="sinistros-map-error">{error}</p>}
                {!loading && hasLoaded && !error && visibleSinistros.length === 0 && (
                    <p>Nenhum sinistro localizado nesta área com os filtros selecionados.</p>
                )}
                {!loading && hasLoaded && !error && visibleSinistros.length > 0 && (
                    <p>{visibleSinistros.length} sinistro(s) exibido(s) nesta área.</p>
                )}
            </div>
        </main>
    );
}
