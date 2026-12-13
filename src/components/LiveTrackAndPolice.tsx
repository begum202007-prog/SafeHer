import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  PhoneCall,
  Play,
  RefreshCw,
  Route,
  Share2,
  Shield,
  ShieldCheck,
  Square,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { GpsPosition, LiveAddress, PoliceStation, SafeRouteOption } from '../types';
import {
  buildGoogleMapsLink,
  buildTelUri,
  fetchNearbyPoliceStations,
  fetchSafeRoutes,
  formatDistance,
  geocodeDestination,
  getCurrentGpsPosition,
  resolveMissingStationAddresses,
  type GeocodedPlace,
} from '../utils/location';
import { PoliceControlRoomCard } from './PoliceControlRoomCard';

interface LiveTrackAndPoliceProps {
  t: TranslationBundle['track'];
  safeRouteT: TranslationBundle['safeRoute'];
  policeConnectT: TranslationBundle['policeConnect'];
  userName: string;
  gps: GpsPosition | null;
  liveAddress: LiveAddress | null;
  resolvingAddress: boolean;
  gpsError: string | null;
  isTracking: boolean;
  trail: [number, number][];
  autoSearchPolice: boolean;
  autoSafeRouteNearest: boolean;
  onAutoSearchHandled: () => void;
  onAutoSafeRouteHandled: () => void;
  onStationsUpdated: (stations: PoliceStation[]) => void;
  onStartTracking: () => void;
  onStopTracking: () => void;
  onGpsAcquired: (pos: GpsPosition) => void;
  onShareCurrentLocation: (pos: GpsPosition | null) => void;
}

const DEFAULT_CENTER: [number, number] = [20.5937, 78.9629];

function createUserMarkerIcon(active: boolean): L.DivIcon {
  return L.divIcon({
    className: 'womensafe-user-pin',
    html: `<div style="width:22px;height:22px;border-radius:9999px;background:#E11D74;border:3px solid #FFFFFF;box-shadow:0 2px 10px rgba(15,23,42,0.45);${
      active ? 'outline:6px solid rgba(225,29,116,0.28);' : ''
    }"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function createPoliceMarkerIcon(): L.DivIcon {
  return L.divIcon({
    className: 'womensafe-police-pin',
    html: `<div style="width:28px;height:28px;border-radius:10px;background:#0F172A;border:2px solid #F472B6;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 3px 10px rgba(15,23,42,0.4);">P</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function createDestinationMarkerIcon(): L.DivIcon {
  return L.divIcon({
    className: 'womensafe-dest-pin',
    html: `<div style="width:26px;height:26px;border-radius:9999px;background:#059669;border:3px solid #FFFFFF;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;box-shadow:0 3px 12px rgba(5,150,105,0.45);">★</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

export const LiveTrackAndPolice: React.FC<LiveTrackAndPoliceProps> = ({
  t,
  safeRouteT,
  policeConnectT,
  userName,
  gps,
  liveAddress,
  resolvingAddress,
  gpsError,
  isTracking,
  trail,
  autoSearchPolice,
  autoSafeRouteNearest,
  onAutoSearchHandled,
  onAutoSafeRouteHandled,
  onStationsUpdated,
  onStartTracking,
  onStopTracking,
  onGpsAcquired,
  onShareCurrentLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const trailLineRef = useRef<L.Polyline | null>(null);
  const policeLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const policeMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const addressAbortRef = useRef<AbortController | null>(null);
  const policeInFlightRef = useRef<Promise<PoliceStation[]> | null>(null);
  const safeRouteSectionRef = useRef<HTMLDivElement | null>(null);

  const [radiusMeters, setRadiusMeters] = useState<number>(10000);
  const [stations, setStations] = useState<PoliceStation[]>([]);
  const [searchingPolice, setSearchingPolice] = useState(false);
  const [policeError, setPoliceError] = useState<string | null>(null);
  const [hasSearchedPolice, setHasSearchedPolice] = useState(false);

  // Safe Route State
  const [destQuery, setDestQuery] = useState('');
  const [destMatches, setDestMatches] = useState<GeocodedPlace[]>([]);
  const [routeOptions, setRouteOptions] = useState<SafeRouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [searchingRoute, setSearchingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter: [number, number] = gps
      ? [gps.latitude, gps.longitude]
      : DEFAULT_CENTER;
    const initialZoom = gps ? 15 : 5;

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const routeGroup = L.layerGroup().addTo(map);
    const policeGroup = L.layerGroup().addTo(map);
    routeLayerRef.current = routeGroup;
    policeLayerRef.current = policeGroup;
    mapInstanceRef.current = map;

    return () => {
      addressAbortRef.current?.abort();
      map.remove();
      mapInstanceRef.current = null;
      userMarkerRef.current = null;
      accuracyCircleRef.current = null;
      trailLineRef.current = null;
      policeLayerRef.current = null;
      routeLayerRef.current = null;
      policeMarkersRef.current.clear();
    };
  }, []);

  // Sync user marker, popup street address, accuracy circle, and breadcrumb trail
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !gps) return;

    const latLng: [number, number] = [gps.latitude, gps.longitude];
    const popupText = liveAddress
      ? `<strong>${liveAddress.formatted.replace(/</g, '&lt;')}</strong><br/>${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`
      : `${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`;

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker(latLng, { icon: createUserMarkerIcon(isTracking) })
        .addTo(map)
        .bindPopup(popupText);
      map.setView(latLng, 15);
    } else {
      userMarkerRef.current.setLatLng(latLng);
      userMarkerRef.current.setIcon(createUserMarkerIcon(isTracking));
      userMarkerRef.current.setPopupContent(popupText);
    }

    if (!accuracyCircleRef.current) {
      accuracyCircleRef.current = L.circle(latLng, {
        radius: gps.accuracy,
        color: '#6D28D9',
        fillColor: '#A855F7',
        fillOpacity: 0.14,
        weight: 1.5,
      }).addTo(map);
    } else {
      accuracyCircleRef.current.setLatLng(latLng);
      accuracyCircleRef.current.setRadius(gps.accuracy);
    }

    if (trail.length > 1) {
      if (!trailLineRef.current) {
        trailLineRef.current = L.polyline(trail, {
          color: '#E11D74',
          weight: 4,
          opacity: 0.85,
        }).addTo(map);
      } else {
        trailLineRef.current.setLatLngs(trail);
      }
    }
  }, [gps, liveAddress, isTracking, trail]);

  // Sync ALL police station markers onto Leaflet map
  useEffect(() => {
    const group = policeLayerRef.current;
    if (!group) return;
    group.clearLayers();
    policeMarkersRef.current.clear();

    for (const station of stations) {
      const marker = L.marker([station.latitude, station.longitude], {
        icon: createPoliceMarkerIcon(),
      });
      const phonesHtml =
        station.phones.length > 0
          ? `<div style="font-size:12px;color:#0F172A;margin-bottom:4px;">${station.phones
              .map((p) => `<a href="${buildTelUri(p)}" style="color:#6D28D9;font-weight:700;">${p.replace(/</g, '&lt;')}</a>`)
              .join(' · ')}</div>`
          : '';
      const addrHtml = station.address
        ? `<div style="font-size:11px;color:#334155;margin-bottom:4px;">${station.address.replace(/</g, '&lt;')}</div>`
        : '';

      marker.bindPopup(
        `<div style="min-width:190px">
          <div style="font-weight:700;color:#0F172A;margin-bottom:4px;">${station.name.replace(/</g, '&lt;')}</div>
          ${addrHtml}
          <div style="font-size:12px;color:#475569;margin-bottom:4px;">${formatDistance(station.distanceMeters)}</div>
          ${phonesHtml}
          <a href="${station.directionsUrl}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:600;color:#E11D74;">Directions &rarr;</a>
        </div>`,
      );
      marker.addTo(group);
      policeMarkersRef.current.set(station.id, marker);
    }
  }, [stations]);

  // Render Safe Route Polylines on Leaflet map
  useEffect(() => {
    const group = routeLayerRef.current;
    const map = mapInstanceRef.current;
    if (!group || !map) return;

    group.clearLayers();
    if (routeOptions.length === 0) return;

    // Draw alternates first so active selected route renders cleanly on top
    const ordered = [...routeOptions].sort((a, b) => {
      if (a.id === selectedRouteId) return 1;
      if (b.id === selectedRouteId) return -1;
      return 0;
    });

    let focusBounds: L.LatLngBounds | null = null;
    for (const opt of ordered) {
      const isSelected = opt.id === selectedRouteId;
      const line = L.polyline(opt.coordinates, {
        color: opt.isSafest ? '#059669' : '#64748B',
        weight: isSelected ? 6 : 4,
        opacity: isSelected ? 0.92 : 0.45,
        dashArray: opt.isSafest ? undefined : '8 6',
      }).addTo(group);

      if (isSelected) {
        focusBounds = line.getBounds();
      }
    }

    const first = routeOptions[0];
    L.marker([first.destinationLat, first.destinationLng], {
      icon: createDestinationMarkerIcon(),
    })
      .bindPopup(`<strong>${first.destinationName.replace(/</g, '&lt;')}</strong>`)
      .addTo(group);

    if (focusBounds && focusBounds.isValid()) {
      map.fitBounds(focusBounds.pad(0.18));
    }
  }, [routeOptions, selectedRouteId]);

  const handleFindPolice = async (overrideRadius?: number): Promise<PoliceStation[]> => {
    addressAbortRef.current?.abort();
    const controller = new AbortController();
    addressAbortRef.current = controller;

    setSearchingPolice(true);
    setPoliceError(null);
    setHasSearchedPolice(true);

    const run = async (): Promise<PoliceStation[]> => {
      try {
        let current = gps;
        if (!current) {
          current = await getCurrentGpsPosition();
          onGpsAcquired(current);
        }
        const radius = overrideRadius ?? radiusMeters;
        const results = await fetchNearbyPoliceStations(current.latitude, current.longitude, radius);
        if (controller.signal.aborted) return [];
        setStations(results);
        onStationsUpdated(results);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView(
            [current.latitude, current.longitude],
            radius >= 15000 ? 11 : radius >= 8000 ? 12 : 14,
          );
        }
        void resolveMissingStationAddresses(
          results,
          (stationId, resolvedAddr) => {
            setStations((prev) => {
              const updated = prev.map((s) =>
                s.id === stationId ? { ...s, address: resolvedAddr } : s,
              );
              onStationsUpdated(updated);
              return updated;
            });
          },
          controller.signal,
        );
        return results;
      } catch (err) {
        if (!controller.signal.aborted) {
          setPoliceError(err instanceof Error ? err.message : t.policeError);
        }
        return [];
      } finally {
        if (!controller.signal.aborted) {
          setSearchingPolice(false);
        }
        if (policeInFlightRef.current === activePromise) {
          policeInFlightRef.current = null;
        }
      }
    };

    const activePromise = run();
    policeInFlightRef.current = activePromise;
    return activePromise;
  };

  const calculateRoutesToPoint = async (
    toLat: number,
    toLng: number,
    destLabel: string,
    explicitOrigin?: GpsPosition,
    preserveMatches = false,
  ) => {
    setSearchingRoute(true);
    setRouteError(null);
    if (!preserveMatches) {
      setDestMatches([]);
    }

    try {
      let current = explicitOrigin || gps;
      if (!current) {
        current = await getCurrentGpsPosition();
        onGpsAcquired(current);
      }
      const options = await fetchSafeRoutes(
        current.latitude,
        current.longitude,
        toLat,
        toLng,
        destLabel,
      );
      setRouteOptions(options);
      setSelectedRouteId(options[0]?.id ?? null);
    } catch (err) {
      setRouteError(err instanceof Error ? err.message : safeRouteT.needGps);
    } finally {
      setSearchingRoute(false);
    }
  };

  const handleSearchSafeRoute = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = destQuery.trim();
    if (!trimmed) return;

    setSearchingRoute(true);
    setRouteError(null);
    setDestMatches([]);

    try {
      let current = gps;
      if (!current) {
        try {
          current = await getCurrentGpsPosition();
          onGpsAcquired(current);
        } catch (gpsErr) {
          const detail = gpsErr instanceof Error ? gpsErr.message : '';
          setRouteError(detail ? `${safeRouteT.needGps} (${detail})` : safeRouteT.needGps);
          setSearchingRoute(false);
          return;
        }
      }
      const places = await geocodeDestination(trimmed, current.latitude, current.longitude);
      if (places.length === 0) {
        setRouteError(safeRouteT.noResults);
        setSearchingRoute(false);
        return;
      }
      if (places.length > 1) {
        setDestMatches(places);
      }
      await calculateRoutesToPoint(
        places[0].latitude,
        places[0].longitude,
        places[0].name,
        current,
        places.length > 1,
      );
    } catch (err) {
      setRouteError(err instanceof Error ? err.message : safeRouteT.needGps);
      setSearchingRoute(false);
    }
  };

  const handleRouteToNearestPolice = async () => {
    setSearchingRoute(true);
    setRouteError(null);
    safeRouteSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      let current = gps;
      if (!current) {
        try {
          current = await getCurrentGpsPosition();
          onGpsAcquired(current);
        } catch (gpsErr) {
          const detail = gpsErr instanceof Error ? gpsErr.message : '';
          setRouteError(detail ? `${safeRouteT.needGps} (${detail})` : safeRouteT.needGps);
          setSearchingRoute(false);
          return;
        }
      }
      let list = stations;
      if (list.length === 0 && policeInFlightRef.current) {
        list = await policeInFlightRef.current;
      }
      if (list.length === 0) {
        list = await handleFindPolice(10000);
      }
      if (list.length === 0) {
        setRadiusMeters(20000);
        list = await handleFindPolice(20000);
      }
      if (list.length === 0) {
        setRouteError(t.noPoliceFound);
        setSearchingRoute(false);
        return;
      }
      const nearest = list[0];
      setDestQuery(nearest.name);
      await calculateRoutesToPoint(nearest.latitude, nearest.longitude, nearest.name, current);
    } catch (err) {
      setRouteError(err instanceof Error ? err.message : safeRouteT.needGps);
      setSearchingRoute(false);
    }
  };

  // Automatically acquire live GPS & fetch nearby police stations when opened
  useEffect(() => {
    if (autoSearchPolice) {
      onAutoSearchHandled();
      void handleFindPolice();
    } else if (!hasSearchedPolice && !searchingPolice) {
      void handleFindPolice();
    }
  }, [autoSearchPolice]);

  useEffect(() => {
    if (autoSafeRouteNearest) {
      onAutoSafeRouteHandled();
      void handleRouteToNearestPolice();
    }
  }, [autoSafeRouteNearest]);

  const handleCenterMap = async () => {
    try {
      const current = gps ?? (await getCurrentGpsPosition());
      if (!gps) onGpsAcquired(current);
      mapInstanceRef.current?.setView([current.latitude, current.longitude], 16);
    } catch {
      // Handled by parent gpsError if denied
    }
  };

  const focusStationOnMap = (station: PoliceStation) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setView([station.latitude, station.longitude], 16);
    policeMarkersRef.current.get(station.id)?.openPopup();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.title}</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isTracking ? (
            <button
              type="button"
              onClick={onStartTracking}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-bold hover:bg-pink-700 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.startTracking}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStopTracking}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Square className="w-4 h-4 fill-current text-pink-400" />
              <span>{t.stopTracking}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleCenterMap()}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-4 h-4 text-purple-700" />
            <span>{t.centerOnMe}</span>
          </button>

          <button
            type="button"
            onClick={() => onShareCurrentLocation(gps)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            <span>{t.shareLocation}</span>
          </button>
        </div>
      </div>

      {/* Live Address & Coordinates Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
            {isTracking && (
              <span className="w-2.5 h-2.5 rounded-full bg-pink-600 animate-pulse" aria-hidden="true" />
            )}
            <span>{isTracking ? t.trackingActive : t.trackingPaused}</span>
          </div>

          {gps && (
            <a
              href={buildGoogleMapsLink(gps.latitude, gps.longitude)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-pink-700 hover:text-pink-800 inline-flex items-center gap-1 underline underline-offset-2 whitespace-nowrap"
            >
              <span>Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {gps ? (
          <div className="space-y-4">
            {/* Prominent Human-Readable Street Address */}
            <div className="rounded-xl bg-purple-50/70 border border-purple-200 p-4 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-pink-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-purple-800">{t.addressLabel}</div>
                <div className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 leading-snug">
                  {liveAddress
                    ? liveAddress.formatted
                    : resolvingAddress
                      ? t.resolvingAddress
                      : `${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-slate-500">{t.latLabel}</div>
                <div className="text-sm sm:text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5" dir="ltr">
                  {gps.latitude.toFixed(6)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.lngLabel}</div>
                <div className="text-sm sm:text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5" dir="ltr">
                  {gps.longitude.toFixed(6)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.accuracyLabel}</div>
                <div className="text-sm sm:text-base font-bold text-slate-900 tabular-nums mt-0.5" dir="ltr">
                  ±{Math.round(gps.accuracy)} m
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.updatedLabel}</div>
                <div className="text-sm sm:text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {new Date(gps.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600">{gpsError || t.waitingGps}</p>
        )}
      </div>

      {/* Interactive Leaflet Map */}
      <div className="rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
        <div ref={mapContainerRef} className="w-full h-[360px] sm:h-[440px]" />
      </div>

      {/* Safe Route Suggestion Panel */}
      <section
        ref={safeRouteSectionRef}
        className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Route className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {safeRouteT.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                {safeRouteT.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleRouteToNearestPolice()}
            disabled={searchingRoute}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-65 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{safeRouteT.routeToNearestPolice}</span>
          </button>
        </div>

        <form onSubmit={(e) => void handleSearchSafeRoute(e)} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={destQuery}
            onChange={(e) => setDestQuery(e.target.value)}
            placeholder={safeRouteT.destinationPlaceholder}
            aria-label={safeRouteT.destinationLabel}
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          <button
            type="submit"
            disabled={searchingRoute || !destQuery.trim()}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            {searchingRoute ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Navigation className="w-4 h-4" />
            )}
            <span>{searchingRoute ? safeRouteT.searchingRoute : safeRouteT.findSafeRoute}</span>
          </button>
          {routeOptions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setRouteOptions([]);
                setSelectedRouteId(null);
                setDestMatches([]);
              }}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <X className="w-4 h-4" />
              <span>{safeRouteT.clearRoute}</span>
            </button>
          )}
        </form>

        {destMatches.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {destMatches.map((place, idx) => (
              <button
                key={`${place.latitude}_${place.longitude}_${idx}`}
                type="button"
                onClick={() =>
                  void calculateRoutesToPoint(place.latitude, place.longitude, place.name)
                }
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-800 cursor-pointer text-left"
              >
                {place.name}
              </button>
            ))}
          </div>
        )}

        {routeError && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-950">
            {safeRouteT.errorPrefix}: {routeError}
          </div>
        )}

        {routeOptions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {routeOptions.map((route) => {
              const selected = route.id === selectedRouteId;
              const mins = Math.max(1, Math.round(route.durationSeconds / 60));
              return (
                <div
                  key={route.id}
                  onClick={() => setSelectedRouteId(route.id)}
                  className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                    selected
                      ? route.isSafest
                        ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-200'
                        : 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-extrabold uppercase tracking-wide ${
                          route.isSafest ? 'text-emerald-700' : 'text-slate-600'
                        }`}
                      >
                        {route.isSafest ? safeRouteT.safestBadge : safeRouteT.alternateBadge}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold tabular-nums ${
                          route.isSafest
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-900'
                        }`}
                      >
                        {safeRouteT.safetyScoreLabel}: {route.safetyScore}/100
                      </span>
                    </div>

                    <div className="text-lg font-extrabold text-slate-900 tabular-nums">
                      {formatDistance(route.distanceMeters)} · ~{mins} min
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs text-slate-700 pt-2 border-t border-black/10 tabular-nums">
                      <div>
                        <div className="text-[11px] text-slate-500">
                          {safeRouteT.policeNearbyLabel}
                        </div>
                        <div className="font-bold text-slate-900">{route.policeCountNearRoute}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">
                          {safeRouteT.safeSpotsLabel}
                        </div>
                        <div className="font-bold text-slate-900">{route.safeSpotsCount}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">
                          {safeRouteT.litRoadsLabel}
                        </div>
                        <div className="font-bold text-slate-900">{route.litRoadsCount}</div>
                      </div>
                    </div>
                  </div>

                  <a
                    href={route.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{safeRouteT.openGoogleMaps}</span>
                  </a>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-xs text-slate-500">{safeRouteT.disclaimer}</p>
      </section>

      {/* Direct Police Control Room Connect Card */}
      <PoliceControlRoomCard
        t={policeConnectT}
        userName={userName}
        gps={gps}
        liveAddress={liveAddress}
        nearestStation={stations[0] || null}
        onNavigateToSafeRoute={() => void handleRouteToNearestPolice()}
        compact
      />

      {/* All Nearby Police Stations Section */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
              <Shield className="w-6 h-6 text-purple-700 shrink-0" />
              <span>{t.policeTitle}</span>
            </h2>
            <p className="text-sm text-slate-600 mt-1">{t.policeSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              {[5000, 10000, 20000].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRadiusMeters(r);
                    if (hasSearchedPolice) void handleFindPolice(r);
                  }}
                  className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    radiusMeters === r
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r / 1000} km
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void handleFindPolice()}
              disabled={searchingPolice}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-70 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {searchingPolice ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>{searchingPolice ? t.searchingPolice : t.searchPolice}</span>
            </button>
          </div>
        </div>

        {/* Always-available Police Emergency Numbers Strip */}
        <div className="rounded-2xl bg-slate-950 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm font-bold text-pink-300">{t.policeEmergencyBar}</div>
          <div className="flex flex-wrap items-center gap-2.5">
            {[
              { num: '100', label: 'Police 100' },
              { num: '112', label: 'Emergency 112' },
              { num: '1091', label: 'Women Police 1091' },
              { num: '181', label: 'Women Helpline 181' },
            ].map((item) => (
              <a
                key={item.num}
                href={`tel:${item.num}`}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-pink-600 text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums"
              >
                <PhoneCall className="w-3.5 h-3.5 text-pink-300" />
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </div>

        {policeError && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950">
            {policeError}
          </div>
        )}

        {hasSearchedPolice && !searchingPolice && !policeError && stations.length === 0 && (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-slate-600">
            {t.noPoliceFound}
          </div>
        )}

        {stations.length > 0 && (
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-600 tabular-nums">
              {stations.length} {t.stationsFoundCount} ({radiusMeters / 1000} km)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stations.map((station) => (
                <div
                  key={station.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:border-purple-300 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => focusStationOnMap(station)}
                        className="text-left font-bold text-base text-slate-900 hover:text-purple-700 transition-colors cursor-pointer"
                      >
                        {station.name}
                      </button>
                      <span className="text-xs font-bold text-pink-700 tabular-nums whitespace-nowrap shrink-0">
                        {formatDistance(station.distanceMeters)}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{station.address || t.resolvingAddress}</span>
                    </p>

                    {station.phones.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {station.phones.map((num) => (
                          <a
                            key={num}
                            href={buildTelUri(num)}
                            dir="ltr"
                            className="min-h-[34px] px-3 py-1 rounded-lg bg-purple-50 border border-purple-200 text-xs font-bold text-purple-900 hover:bg-purple-100 inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap"
                          >
                            <PhoneCall className="w-3.5 h-3.5 text-purple-700" />
                            <span>{num}</span>
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">{t.phoneUnavailable}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={station.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-purple-700 text-white text-xs font-semibold hover:bg-purple-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>{t.directionsBtn}</span>
                    </a>

                    {station.phone && (
                      <a
                        href={buildTelUri(station.phone)}
                        className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <PhoneCall className="w-4 h-4 text-pink-400" />
                        <span>{t.callStation}</span>
                      </a>
                    )}

                    <a
                      href="tel:100"
                      className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-pink-600" />
                      <span>100</span>
                    </a>

                    <a
                      href="tel:112"
                      className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-purple-700" />
                      <span>112</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
