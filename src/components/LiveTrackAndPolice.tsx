import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  Circle,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  Polyline,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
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
  Search,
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
import { FallbackOsmMap } from './FallbackOsmMap';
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
  isManualLocation: boolean;
  refreshingGps: boolean;
  trail: [number, number][];
  autoSearchPolice: boolean;
  autoSafeRouteNearest: boolean;
  onAutoSearchHandled: () => void;
  onAutoSafeRouteHandled: () => void;
  onStationsUpdated: (stations: PoliceStation[]) => void;
  onStartTracking: () => void;
  onStopTracking: () => void;
  onGpsAcquired: (pos: GpsPosition) => void;
  onRefreshGps: () => void;
  onSetManualLocation: (lat: number, lng: number, label?: string) => void;
  onShareCurrentLocation: (pos: GpsPosition | null) => void;
}

const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 };
const BUILD_TIME_MAPS_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

interface CameraFocusRequest {
  lat: number;
  lng: number;
  zoom: number;
  nonce: number;
}

interface MapViewportControllerProps {
  gpsLat: number | null;
  gpsLng: number | null;
  gpsAccuracy: number | null;
  isManualLocation: boolean;
  cameraFocus: CameraFocusRequest | null;
  selectedRoute: SafeRouteOption | null;
}

const MapViewportController: React.FC<MapViewportControllerProps> = ({
  gpsLat,
  gpsLng,
  gpsAccuracy,
  isManualLocation,
  cameraFocus,
  selectedRoute,
}) => {
  const map = useMap();
  const coreLib = useMapsLibrary('core');
  const lastCenteredRef = useRef<{ lat: number; lng: number; accuracy: number } | null>(null);
  const lastFocusNonceRef = useRef<number>(0);

  // Center on GPS acquisition, significant movement, or background GPS refinement
  useEffect(() => {
    if (!map || gpsLat === null || gpsLng === null || gpsAccuracy === null) return;
    const prev = lastCenteredRef.current;
    const movedFar =
      !prev ||
      Math.abs(prev.lat - gpsLat) > 0.0006 ||
      Math.abs(prev.lng - gpsLng) > 0.0006;
    const sharpened = Boolean(prev && prev.accuracy > 80 && gpsAccuracy <= 65);
    if (!prev || movedFar || sharpened || isManualLocation) {
      lastCenteredRef.current = { lat: gpsLat, lng: gpsLng, accuracy: gpsAccuracy };
      map.panTo({ lat: gpsLat, lng: gpsLng });
      map.setZoom(gpsAccuracy <= 80 || isManualLocation ? 16 : 14);
    }
  }, [map, gpsLat, gpsLng, gpsAccuracy, isManualLocation]);

  // Explicit camera pan/zoom triggers (Center on Me, Station focus, Manual place selection)
  useEffect(() => {
    if (!map || !cameraFocus || cameraFocus.nonce === lastFocusNonceRef.current) return;
    lastFocusNonceRef.current = cameraFocus.nonce;
    map.panTo({ lat: cameraFocus.lat, lng: cameraFocus.lng });
    map.setZoom(cameraFocus.zoom);
  }, [map, cameraFocus]);

  // Fit map bounds around selected Safe Route
  const selectedRouteKey = selectedRoute
    ? `${selectedRoute.id}:${selectedRoute.coordinates.length}`
    : '';

  useEffect(() => {
    if (!map || !coreLib || !selectedRoute || selectedRoute.coordinates.length === 0) return;
    const bounds = new coreLib.LatLngBounds();
    for (const [lat, lng] of selectedRoute.coordinates) {
      bounds.extend({ lat, lng });
    }
    if (gpsLat !== null && gpsLng !== null) {
      bounds.extend({ lat: gpsLat, lng: gpsLng });
    }
    bounds.extend({ lat: selectedRoute.destinationLat, lng: selectedRoute.destinationLng });
    map.fitBounds(bounds, 48);
  }, [map, coreLib, selectedRouteKey]);

  return null;
};

const MapApiStatusWatcher: React.FC<{ onFatalError: () => void }> = ({ onFatalError }) => {
  const status = useApiLoadingStatus();

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      onFatalError();
    } else if (status === APILoadingStatus.FAILED) {
      onFatalError();
    }
  }, [status, onFatalError]);

  return null;
};

interface UserLocationMarkerProps {
  gps: GpsPosition;
  liveAddress: LiveAddress | null;
  isTracking: boolean;
  isOpen: boolean;
  onSelect: () => void;
  onClose: () => void;
  onDragEnd: (lat: number, lng: number) => void;
}

const UserLocationMarker: React.FC<UserLocationMarkerProps> = ({
  gps,
  liveAddress,
  isTracking,
  isOpen,
  onSelect,
  onClose,
  onDragEnd,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const position = useMemo(
    () => ({ lat: gps.latitude, lng: gps.longitude }),
    [gps.latitude, gps.longitude],
  );

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        draggable={true}
        clickable={true}
        title={liveAddress?.formatted || `${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`}
        zIndex={30}
        onClick={onSelect}
        onDragEnd={(e: { latLng?: { lat: () => number; lng: () => number } | null }) => {
          const lat = e.latLng?.lat();
          const lng = e.latLng?.lng();
          if (typeof lat === 'number' && typeof lng === 'number') {
            onDragEnd(lat, lng);
          }
        }}
      >
        <div
          className={`w-6 h-6 rounded-full bg-pink-600 border-[3px] border-white shadow-lg cursor-grab active:cursor-grabbing ${
            isTracking ? 'ring-4 ring-pink-500/35' : ''
          }`}
        />
      </AdvancedMarker>
      {isOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onClose}>
          <div className="text-slate-900 space-y-1 p-0.5">
            <div className="text-xs font-extrabold text-pink-700">Your Live Location</div>
            <div className="text-xs font-semibold leading-snug">
              {liveAddress?.formatted || `${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`}
            </div>
            <div className="text-[11px] text-slate-600 font-mono tabular-nums" dir="ltr">
              {gps.latitude.toFixed(5)}, {gps.longitude.toFixed(5)} (±{Math.round(gps.accuracy)} m)
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface PoliceStationMarkerProps {
  station: PoliceStation;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}

const PoliceStationMarker: React.FC<PoliceStationMarkerProps> = ({
  station,
  isSelected,
  onSelect,
  onClose,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const position = useMemo(
    () => ({ lat: station.latitude, lng: station.longitude }),
    [station.latitude, station.longitude],
  );

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        clickable={true}
        title={station.name}
        zIndex={isSelected ? 25 : 15}
        onClick={onSelect}
      >
        <div
          className={`w-7 h-7 rounded-[10px] border-2 text-white flex items-center justify-center font-bold text-xs shadow-md cursor-pointer transition-transform ${
            isSelected
              ? 'bg-pink-600 border-white scale-110'
              : 'bg-slate-900 border-pink-400 hover:scale-105'
          }`}
        >
          P
        </div>
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onClose}>
          <div className="min-w-[190px] text-slate-900 space-y-1.5 p-0.5">
            <div className="font-bold text-xs sm:text-sm leading-snug">{station.name}</div>
            {station.address && (
              <div className="text-[11px] text-slate-600 leading-snug">{station.address}</div>
            )}
            <div className="text-xs font-semibold text-slate-700 tabular-nums">
              {formatDistance(station.distanceMeters)}
            </div>
            {station.phones.length > 0 && (
              <div className="flex flex-wrap gap-2 text-xs">
                {station.phones.map((p) => (
                  <a
                    key={p}
                    href={buildTelUri(p)}
                    className="font-bold text-purple-700 hover:underline tabular-nums"
                  >
                    {p}
                  </a>
                ))}
              </div>
            )}
            <div>
              <a
                href={station.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-pink-600 hover:underline inline-flex items-center gap-1"
              >
                <span>Directions</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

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
  isManualLocation,
  refreshingGps,
  trail,
  autoSearchPolice,
  autoSafeRouteNearest,
  onAutoSearchHandled,
  onAutoSafeRouteHandled,
  onStationsUpdated,
  onStartTracking,
  onStopTracking,
  onGpsAcquired,
  onRefreshGps,
  onSetManualLocation,
  onShareCurrentLocation,
}) => {
  const addressAbortRef = useRef<AbortController | null>(null);
  const policeInFlightRef = useRef<Promise<PoliceStation[]> | null>(null);
  const safeRouteSectionRef = useRef<HTMLDivElement | null>(null);

  const [mapsApiKey, setMapsApiKey] = useState<string>(BUILD_TIME_MAPS_KEY);
  const [resolvingMapsKey, setResolvingMapsKey] = useState<boolean>(!BUILD_TIME_MAPS_KEY);
  const [googleMapFailed, setGoogleMapFailed] = useState<boolean>(false);
  const [cameraFocus, setCameraFocus] = useState<CameraFocusRequest | null>(null);
  const [userInfoOpen, setUserInfoOpen] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);

  useEffect(() => {
    const onQuotaOrAuthFailure = () => {
      setGoogleMapFailed(true);
    };
    window.addEventListener('gmp-quota-exceeded', onQuotaOrAuthFailure);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaOrAuthFailure);
    };
  }, []);

  useEffect(() => {
    if (BUILD_TIME_MAPS_KEY) return;
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    fetch('/api/maps-config', {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const text = await res.text();
        return JSON.parse(text) as { apiKey?: string };
      })
      .then((data) => {
        if (!active) return;
        const key = typeof data?.apiKey === 'string' ? data.apiKey.trim() : '';
        if (key) {
          setMapsApiKey(key);
        }
      })
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(timer);
        if (active) setResolvingMapsKey(false);
      });
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const triggerCameraFocus = (lat: number, lng: number, zoom: number) => {
    setCameraFocus({ lat, lng, zoom, nonce: Date.now() + Math.random() });
  };

  const [radiusMeters, setRadiusMeters] = useState<number>(10000);
  const [stations, setStations] = useState<PoliceStation[]>([]);
  const [searchingPolice, setSearchingPolice] = useState(false);
  const [policeError, setPoliceError] = useState<string | null>(null);
  const [hasSearchedPolice, setHasSearchedPolice] = useState(false);

  // Manual Exact Place Calibration State
  const [manualQuery, setManualQuery] = useState('');
  const [manualMatches, setManualMatches] = useState<GeocodedPlace[]>([]);
  const [searchingManual, setSearchingManual] = useState(false);
  const [manualSearchError, setManualSearchError] = useState<string | null>(null);

  // Safe Route State
  const [destQuery, setDestQuery] = useState('');
  const [destMatches, setDestMatches] = useState<GeocodedPlace[]>([]);
  const [routeOptions, setRouteOptions] = useState<SafeRouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [searchingRoute, setSearchingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Abort pending station address lookups cleanly on unmount
  useEffect(() => {
    return () => {
      addressAbortRef.current?.abort();
    };
  }, []);

  const handleFindPolice = async (
    overrideRadius?: number,
    explicitPos?: GpsPosition,
  ): Promise<PoliceStation[]> => {
    addressAbortRef.current?.abort();
    const controller = new AbortController();
    addressAbortRef.current = controller;

    setSearchingPolice(true);
    setPoliceError(null);
    setHasSearchedPolice(true);

    const run = async (): Promise<PoliceStation[]> => {
      try {
        let current = explicitPos ?? gps;
        if (!current) {
          current = await getCurrentGpsPosition();
          onGpsAcquired(current);
        }
        const radius = overrideRadius ?? radiusMeters;
        const results = await fetchNearbyPoliceStations(current.latitude, current.longitude, radius);
        if (controller.signal.aborted) return [];
        setStations(results);
        onStationsUpdated(results);
        triggerCameraFocus(
          current.latitude,
          current.longitude,
          radius >= 15000 ? 12 : radius >= 8000 ? 13 : 14,
        );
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

  const handleSearchManualLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualQuery.trim();
    if (!trimmed) return;
    setSearchingManual(true);
    setManualSearchError(null);
    setManualMatches([]);
    try {
      const places = await geocodeDestination(trimmed, gps?.latitude, gps?.longitude);
      if (places.length === 0) {
        setManualSearchError(t.exactSearchNotFound);
      } else if (places.length === 1) {
        applyManualPlace(places[0]);
      } else {
        setManualMatches(places);
      }
    } catch {
      setManualSearchError(t.exactSearchNotFound);
    } finally {
      setSearchingManual(false);
    }
  };

  const applyManualPlace = (place: GeocodedPlace) => {
    setManualMatches([]);
    setManualSearchError(null);
    setManualQuery(place.name);
    onSetManualLocation(place.latitude, place.longitude, place.name);
    triggerCameraFocus(place.latitude, place.longitude, 16);
    void handleFindPolice(radiusMeters, {
      latitude: place.latitude,
      longitude: place.longitude,
      accuracy: 10,
      speed: null,
      heading: null,
      timestamp: Date.now(),
    });
  };

  const handleCenterMap = async () => {
    try {
      const current = gps ?? (await getCurrentGpsPosition());
      if (!gps) onGpsAcquired(current);
      triggerCameraFocus(current.latitude, current.longitude, 16);
      setSelectedStationId(null);
      setUserInfoOpen(true);
    } catch {
      // Handled by parent gpsError if denied
    }
  };

  const focusStationOnMap = (station: PoliceStation) => {
    setUserInfoOpen(false);
    setSelectedStationId(station.id);
    triggerCameraFocus(station.latitude, station.longitude, 16);
  };

  const trailPath = useMemo(
    () => trail.map(([lat, lng]) => ({ lat, lng })),
    [trail],
  );

  const selectedRoute = useMemo(
    () => routeOptions.find((r) => r.id === selectedRouteId) ?? routeOptions[0] ?? null,
    [routeOptions, selectedRouteId],
  );

  const orderedRoutes = useMemo(
    () =>
      [...routeOptions].sort((a, b) => {
        if (a.id === selectedRouteId) return 1;
        if (b.id === selectedRouteId) return -1;
        return 0;
      }),
    [routeOptions, selectedRouteId],
  );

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
            onClick={onRefreshGps}
            disabled={refreshingGps}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-purple-200 bg-purple-50 text-purple-900 text-sm font-bold hover:bg-purple-100 disabled:opacity-60 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-4 h-4 text-purple-700 ${refreshingGps ? 'animate-spin' : ''}`} />
            <span>{isManualLocation ? t.useDeviceGpsBtn : t.refreshGps}</span>
          </button>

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
          <div className="flex flex-wrap items-center gap-2.5 text-sm font-bold text-slate-900">
            {isTracking && (
              <span className="w-2.5 h-2.5 rounded-full bg-pink-600 animate-pulse" aria-hidden="true" />
            )}
            <span>{isTracking ? t.trackingActive : t.trackingPaused}</span>
            {gps && (
              <span
                className={`text-xs font-extrabold tabular-nums ${
                  isManualLocation
                    ? 'text-purple-700'
                    : gps.accuracy <= 60
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                }`}
              >
                ·{' '}
                {isManualLocation
                  ? t.manualGpsBadge
                  : gps.accuracy <= 60
                    ? `${t.preciseGpsBadge} (±${Math.round(gps.accuracy)} m)`
                    : `${t.approxGpsBadge} (±${Math.round(gps.accuracy)} m)`}
              </span>
            )}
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

            {!isManualLocation && gps.accuracy > 100 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-950 leading-relaxed">
                {t.approxGpsNotice}
              </div>
            )}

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

        {/* Set Exact Location Calibration Bar */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="text-xs font-bold text-slate-700">{t.manualLocationTitle}</div>
          <form onSubmit={(e) => void handleSearchManualLocation(e)} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder={t.manualLocationPlaceholder}
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
            <button
              type="submit"
              disabled={searchingManual || !manualQuery.trim()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {searchingManual ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{t.setExactBtn}</span>
            </button>
          </form>

          {manualMatches.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {manualMatches.map((place, idx) => (
                <button
                  key={`${place.latitude}_${place.longitude}_${idx}`}
                  type="button"
                  onClick={() => applyManualPlace(place)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-semibold text-purple-950 cursor-pointer text-left"
                >
                  {place.name}
                </button>
              ))}
            </div>
          )}

          {manualSearchError && (
            <div className="space-y-2">
              <p className="text-xs text-amber-800 font-medium">{manualSearchError}</p>
              {gps && manualQuery.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    const custom = manualQuery.trim();
                    setManualSearchError(null);
                    onSetManualLocation(gps.latitude, gps.longitude, custom);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {t.labelCurrentSpotBtn}: &ldquo;{manualQuery.trim()}&rdquo;
                  </span>
                </button>
              )}
            </div>
          )}

          <p className="text-xs text-slate-500">{t.dragPinHint}</p>
        </div>
      </div>

      {/* Interactive Map (Google Maps when key is active, OpenStreetMap fallback when hosted without key) */}
      <div className="rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
        {mapsApiKey && !googleMapFailed ? (
          <APIProvider
            apiKey={mapsApiKey}
            language="en"
            region="IN"
            libraries={['marker', 'routes', 'places']}
          >
            <div className="w-full h-[360px] sm:h-[440px]">
              <GoogleMap
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                defaultCenter={
                  gps ? { lat: gps.latitude, lng: gps.longitude } : DEFAULT_CENTER
                }
                defaultZoom={gps ? 16 : 5}
                gestureHandling="greedy"
                streetViewControl={false}
                mapTypeControl={true}
                fullscreenControl={true}
                style={{ width: '100%', height: '100%' }}
              >
                <MapViewportController
                  gpsLat={gps?.latitude ?? null}
                  gpsLng={gps?.longitude ?? null}
                  gpsAccuracy={gps?.accuracy ?? null}
                  isManualLocation={isManualLocation}
                  cameraFocus={cameraFocus}
                  selectedRoute={selectedRoute}
                />

                {gps && (
                  <>
                    <Circle
                      center={{ lat: gps.latitude, lng: gps.longitude }}
                      radius={gps.accuracy}
                      strokeColor="#6D28D9"
                      strokeOpacity={0.65}
                      strokeWeight={1.5}
                      fillColor="#A855F7"
                      fillOpacity={0.14}
                      clickable={false}
                    />
                    <UserLocationMarker
                      gps={gps}
                      liveAddress={liveAddress}
                      isTracking={isTracking}
                      isOpen={userInfoOpen}
                      onSelect={() => {
                        setSelectedStationId(null);
                        setUserInfoOpen(true);
                      }}
                      onClose={() => setUserInfoOpen(false)}
                      onDragEnd={(lat, lng) => onSetManualLocation(lat, lng)}
                    />
                  </>
                )}

                {trailPath.length > 1 && (
                  <Polyline
                    path={trailPath}
                    strokeColor="#E11D74"
                    strokeOpacity={0.85}
                    strokeWeight={4}
                  />
                )}

                {stations.map((station) => (
                  <PoliceStationMarker
                    key={station.id}
                    station={station}
                    isSelected={selectedStationId === station.id}
                    onSelect={() => {
                      setUserInfoOpen(false);
                      setSelectedStationId(station.id);
                    }}
                    onClose={() => setSelectedStationId(null)}
                  />
                ))}

                {orderedRoutes.map((opt) => {
                  const isSelected = opt.id === selectedRouteId;
                  return (
                    <Polyline
                      key={opt.id}
                      path={opt.coordinates.map(([lat, lng]) => ({ lat, lng }))}
                      strokeColor={opt.isSafest ? '#059669' : '#64748B'}
                      strokeWeight={isSelected ? 6 : 4}
                      strokeOpacity={isSelected ? 0.92 : 0.45}
                      zIndex={isSelected ? 20 : 10}
                      onClick={() => setSelectedRouteId(opt.id)}
                    />
                  );
                })}

                {routeOptions.length > 0 && (
                  <AdvancedMarker
                    position={{
                      lat: routeOptions[0].destinationLat,
                      lng: routeOptions[0].destinationLng,
                    }}
                    title={routeOptions[0].destinationName}
                    zIndex={28}
                  >
                    <Pin
                      background="#059669"
                      borderColor="#065F46"
                      glyphColor="#FFFFFF"
                    />
                  </AdvancedMarker>
                )}
              </GoogleMap>
            </div>
            <MapApiStatusWatcher onFatalError={() => setGoogleMapFailed(true)} />
          </APIProvider>
        ) : resolvingMapsKey ? (
          <div className="w-full h-[360px] sm:h-[440px] flex flex-col items-center justify-center p-6 text-center bg-slate-100 text-slate-600 space-y-2">
            <Loader2 className="w-7 h-7 animate-spin text-pink-600" />
            <p className="text-sm font-semibold text-slate-700">Loading map...</p>
          </div>
        ) : (
          <FallbackOsmMap
            gps={gps}
            liveAddress={liveAddress}
            isTracking={isTracking}
            isManualLocation={isManualLocation}
            trail={trail}
            stations={stations}
            routeOptions={routeOptions}
            selectedRouteId={selectedRouteId}
            cameraFocus={cameraFocus}
            selectedStationId={selectedStationId}
            onSelectRoute={setSelectedRouteId}
            onSetManualLocation={(lat, lng) => onSetManualLocation(lat, lng)}
          />
        )}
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

        <div className="space-y-1 text-xs text-slate-500">
          <p>{safeRouteT.disclaimer}</p>
          <p>
            Walking routes are in beta and might sometimes lack clear sidewalks or pedestrian paths. Always stay alert and verify your surroundings.
          </p>
        </div>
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
