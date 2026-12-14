import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { GpsPosition, LiveAddress, PoliceStation, SafeRouteOption } from '../types';
import { buildTelUri, formatDistance } from '../utils/location';

interface CameraFocusRequest {
  lat: number;
  lng: number;
  zoom: number;
  nonce: number;
}

interface FallbackOsmMapProps {
  gps: GpsPosition | null;
  liveAddress: LiveAddress | null;
  isTracking: boolean;
  isManualLocation: boolean;
  trail: [number, number][];
  stations: PoliceStation[];
  routeOptions: SafeRouteOption[];
  selectedRouteId: string | null;
  cameraFocus: CameraFocusRequest | null;
  selectedStationId: string | null;
  onSelectRoute: (routeId: string) => void;
  onSetManualLocation: (lat: number, lng: number) => void;
}

const DEFAULT_CENTER: [number, number] = [20.5937, 78.9629];

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const FallbackOsmMap: React.FC<FallbackOsmMapProps> = ({
  gps,
  liveAddress,
  isTracking,
  isManualLocation,
  trail,
  stations,
  routeOptions,
  selectedRouteId,
  cameraFocus,
  selectedStationId,
  onSelectRoute,
  onSetManualLocation,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const trailLayerRef = useRef<L.LayerGroup | null>(null);
  const stationsLayerRef = useRef<L.LayerGroup | null>(null);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const stationMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const lastCenteredRef = useRef<{ lat: number; lng: number; accuracy: number } | null>(null);
  const lastFocusNonceRef = useRef<number>(0);
  const onSetManualLocationRef = useRef(onSetManualLocation);
  const onSelectRouteRef = useRef(onSelectRoute);

  onSetManualLocationRef.current = onSetManualLocation;
  onSelectRouteRef.current = onSelectRoute;

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: gps ? [gps.latitude, gps.longitude] : DEFAULT_CENTER,
      zoom: gps ? 16 : 5,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    routesLayerRef.current = L.layerGroup().addTo(map);
    trailLayerRef.current = L.layerGroup().addTo(map);
    stationsLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      userLayerRef.current = null;
      trailLayerRef.current = null;
      stationsLayerRef.current = null;
      routesLayerRef.current = null;
      stationMarkersRef.current.clear();
    };
  }, []);

  // Render draggable user GPS pin & accuracy circle
  useEffect(() => {
    const map = mapRef.current;
    const layer = userLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (!gps) return;

    L.circle([gps.latitude, gps.longitude], {
      radius: gps.accuracy,
      color: '#6D28D9',
      opacity: 0.65,
      weight: 1.5,
      fillColor: '#A855F7',
      fillOpacity: 0.14,
      interactive: false,
    }).addTo(layer);

    const userIcon = L.divIcon({
      className: 'womensafe-user-pin',
      html: `<div style="width:24px;height:24px;border-radius:9999px;background:#DB2777;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(15,23,42,0.35);${
        isTracking ? 'outline:4px solid rgba(236,72,153,0.35);' : ''
      }"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const marker = L.marker([gps.latitude, gps.longitude], {
      icon: userIcon,
      draggable: true,
      zIndexOffset: 500,
    }).addTo(layer);

    const addrLabel = escapeHtml(
      liveAddress?.formatted || `${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`,
    );
    marker.bindPopup(
      `<div style="min-width:170px;font-family:system-ui,sans-serif;">
        <div style="font-size:12px;font-weight:800;color:#BE185D;">Your Live Location</div>
        <div style="font-size:12px;font-weight:600;color:#0F172A;margin-top:3px;line-height:1.35;">${addrLabel}</div>
        <div style="font-size:11px;color:#475569;margin-top:3px;font-family:monospace;">${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)} (&plusmn;${Math.round(gps.accuracy)} m)</div>
      </div>`,
    );

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onSetManualLocationRef.current(pos.lat, pos.lng);
    });

    const prev = lastCenteredRef.current;
    const movedFar =
      !prev ||
      Math.abs(prev.lat - gps.latitude) > 0.0006 ||
      Math.abs(prev.lng - gps.longitude) > 0.0006;
    const sharpened = Boolean(prev && prev.accuracy > 80 && gps.accuracy <= 65);
    if (!prev || movedFar || sharpened || isManualLocation) {
      lastCenteredRef.current = {
        lat: gps.latitude,
        lng: gps.longitude,
        accuracy: gps.accuracy,
      };
      map.setView([gps.latitude, gps.longitude], gps.accuracy <= 80 || isManualLocation ? 16 : 14);
    }
  }, [gps, liveAddress, isTracking, isManualLocation]);

  // Render live tracking trail
  useEffect(() => {
    const layer = trailLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (trail.length > 1) {
      L.polyline(trail, {
        color: '#E11D74',
        opacity: 0.85,
        weight: 4,
      }).addTo(layer);
    }
  }, [trail]);

  // Render nearby police stations
  useEffect(() => {
    const layer = stationsLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    stationMarkersRef.current.clear();

    for (const station of stations) {
      const isSelected = station.id === selectedStationId;
      const stationIcon = L.divIcon({
        className: 'womensafe-police-pin',
        html: `<div style="width:28px;height:28px;border-radius:10px;border:2px solid ${
          isSelected ? '#FFFFFF' : '#F472B6'
        };background:${
          isSelected ? '#DB2777' : '#0F172A'
        };color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;box-shadow:0 3px 10px rgba(15,23,42,0.3);">P</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([station.latitude, station.longitude], {
        icon: stationIcon,
        zIndexOffset: isSelected ? 400 : 200,
      }).addTo(layer);

      const phoneLinks = station.phones
        .map(
          (p) =>
            `<a href="${escapeHtml(buildTelUri(p))}" style="font-weight:700;color:#6D28D9;text-decoration:none;margin-right:8px;">${escapeHtml(p)}</a>`,
        )
        .join('');

      marker.bindPopup(
        `<div style="min-width:185px;font-family:system-ui,sans-serif;line-height:1.4;">
          <div style="font-weight:700;font-size:13px;color:#0F172A;">${escapeHtml(station.name)}</div>
          ${
            station.address
              ? `<div style="font-size:11px;color:#475569;margin-top:3px;">${escapeHtml(station.address)}</div>`
              : ''
          }
          <div style="font-size:12px;font-weight:600;color:#334155;margin-top:4px;">${escapeHtml(formatDistance(station.distanceMeters))}</div>
          ${phoneLinks ? `<div style="margin-top:4px;font-size:12px;">${phoneLinks}</div>` : ''}
          <div style="margin-top:6px;">
            <a href="${escapeHtml(station.directionsUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:700;color:#DB2777;text-decoration:underline;">Directions</a>
          </div>
        </div>`,
      );

      stationMarkersRef.current.set(station.id, marker);
    }
  }, [stations, selectedStationId]);

  // Open popup when station is focused from list
  useEffect(() => {
    if (!selectedStationId) return;
    const marker = stationMarkersRef.current.get(selectedStationId);
    if (marker) {
      marker.openPopup();
    }
  }, [selectedStationId]);

  // Render safe route options and destination pin
  useEffect(() => {
    const map = mapRef.current;
    const layer = routesLayerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    if (routeOptions.length === 0) return;

    const ordered = [...routeOptions].sort((a, b) => {
      if (a.id === selectedRouteId) return 1;
      if (b.id === selectedRouteId) return -1;
      return 0;
    });

    for (const opt of ordered) {
      const isSelected = opt.id === (selectedRouteId ?? routeOptions[0]?.id);
      const poly = L.polyline(opt.coordinates, {
        color: opt.isSafest ? '#059669' : '#64748B',
        weight: isSelected ? 6 : 4,
        opacity: isSelected ? 0.92 : 0.45,
      }).addTo(layer);
      poly.on('click', () => onSelectRouteRef.current(opt.id));
    }

    const dest = routeOptions[0];
    const destIcon = L.divIcon({
      className: 'womensafe-dest-pin',
      html: `<div style="width:24px;height:24px;border-radius:9999px;background:#059669;border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(6,95,70,0.4);"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    L.marker([dest.destinationLat, dest.destinationLng], {
      icon: destIcon,
      title: dest.destinationName,
      zIndexOffset: 450,
    }).addTo(layer);

    const activeRoute = routeOptions.find((r) => r.id === selectedRouteId) ?? routeOptions[0];
    if (activeRoute && activeRoute.coordinates.length > 0) {
      const bounds = L.latLngBounds(activeRoute.coordinates);
      if (gps) {
        bounds.extend([gps.latitude, gps.longitude]);
      }
      bounds.extend([activeRoute.destinationLat, activeRoute.destinationLng]);
      map.fitBounds(bounds, { padding: [44, 44] });
    }
  }, [routeOptions, selectedRouteId]);

  // Handle explicit camera pan/zoom triggers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !cameraFocus || cameraFocus.nonce === lastFocusNonceRef.current) return;
    lastFocusNonceRef.current = cameraFocus.nonce;
    map.setView([cameraFocus.lat, cameraFocus.lng], cameraFocus.zoom);
  }, [cameraFocus]);

  return <div ref={containerRef} className="w-full h-[360px] sm:h-[440px] z-0" />;
};
