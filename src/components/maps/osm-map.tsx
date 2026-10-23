"use client";

import * as React from 'react';
import 'leaflet/dist/leaflet.css';
import type { Map as LeafletMap, LayerGroup } from 'leaflet';

export interface OsmMapMarker {
  lat: number;
  lng: number;
  label?: string;
  title?: string;
  popupText?: string;
  color?: 'blue' | 'green' | 'red' | 'orange' | 'purple';
  draggable?: boolean;
  onDragEnd?: (lat: number, lng: number) => void;
}

export interface OsmMapPoint {
  lat: number;
  lng: number;
}

export interface OsmMapProps {
  markers?: OsmMapMarker[];
  polyline?: OsmMapPoint[];
  center?: OsmMapPoint;
  zoom?: number;
  fit?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onMapClick?: (lat: number, lng: number) => void;
}

const DEFAULT_CENTER: OsmMapPoint = { lat: -14.235, lng: -51.925 };
const DEFAULT_ZOOM = 4;

const COLOR_MAP: Record<NonNullable<OsmMapMarker['color']>, string> = {
  blue: '#2563eb',
  green: '#16a34a',
  red: '#dc2626',
  orange: '#f97316',
  purple: '#7c3aed',
};

function createIcon(L: any, label?: string, color: OsmMapMarker['color'] = 'blue') {
  const bg = COLOR_MAP[color] || COLOR_MAP.blue;

  if (label) {
    return L.divIcon({
      className: 'osm-marker',
      html: `<div style="background:${bg};color:#fff;border:2px solid #fff;border-radius:9999px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;box-shadow:0 1px 6px rgba(0,0,0,.4)">${label.replace(/[&<>"']/g, "")}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
    });
  }

  return L.divIcon({
    className: 'osm-marker',
    html: `<div style="background:${bg};width:18px;height:18px;border-radius:9999px;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.4)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -9],
  });
}

export function OsmMap({
  markers = [],
  polyline,
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  fit = true,
  className,
  style,
  onMapClick,
}: OsmMapProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<LeafletMap | null>(null);
  const layerRef = React.useRef<LayerGroup | null>(null);
  const leafletRef = React.useRef<any>(null);
  const clickHandlerRef = React.useRef<OsmMapProps['onMapClick']>(onMapClick);
  const [ready, setReady] = React.useState(false);

  clickHandlerRef.current = onMapClick;

  // Inicializa o mapa uma única vez
  React.useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;

    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !containerRef.current || mapRef.current) return;

      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [center.lat, center.lng],
        zoom,
        zoomControl: true,
        attributionControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      map.on('click', (e: any) => {
        clickHandlerRef.current?.(e.latlng.lat, e.latlng.lng);
      });

      const layer = L.layerGroup().addTo(map);

      mapRef.current = map;
      layerRef.current = layer;

      resizeObserver = new ResizeObserver(() => {
        try {
          map.invalidateSize();
        } catch {
          /* ignore */
        }
      });
      resizeObserver.observe(containerRef.current);

      setReady(true);
    })();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      layerRef.current = null;
      leafletRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Assinatura estável para evitar redesenhar a cada render do pai
  const dataSignature = React.useMemo(
    () => JSON.stringify({ m: markers, p: polyline }),
    [markers, polyline]
  );

  // Desenha marcadores e a rota
  React.useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!L || !map || !layer) return;

    layer.clearLayers();

    const allPoints: [number, number][] = [];

    if (polyline && polyline.length > 1) {
      const pts = polyline.map((p) => [p.lat, p.lng] as [number, number]);
      L.polyline(pts, { color: '#2563eb', weight: 5, opacity: 0.85 }).addTo(layer);
      pts.forEach((p) => allPoints.push(p));
    }

    markers.forEach((marker) => {
      const leafletMarker = L.marker([marker.lat, marker.lng], {
        icon: createIcon(L, marker.label, marker.color),
        draggable: marker.draggable,
      });

      if (marker.title) {
        const tooltip = document.createElement('span');
        tooltip.textContent = marker.title;
        leafletMarker.bindTooltip(tooltip);
      }
      if (marker.popupText) {
        const popup = document.createElement('div');
        popup.style.whiteSpace = 'pre-line';
        popup.textContent = marker.popupText;
        leafletMarker.bindPopup(popup);
      }
      if (marker.draggable && marker.onDragEnd) {
        leafletMarker.on('dragend', () => {
          const pos = leafletMarker.getLatLng();
          marker.onDragEnd?.(pos.lat, pos.lng);
        });
      }

      leafletMarker.addTo(layer);
      allPoints.push([marker.lat, marker.lng]);
    });

    if (fit && allPoints.length > 0) {
      if (allPoints.length === 1) {
        map.setView(allPoints[0], 12);
      } else {
        map.fitBounds(L.latLngBounds(allPoints), { padding: [30, 30] });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, dataSignature, fit]);

  return (
    <div
      ref={containerRef}
      className={`osm-map-container ${className || ''}`}
      style={{ height: 400, ...style }}
      data-1p-ignore
      data-lpignore="true"
      data-form-type="other"
    />
  );
}
