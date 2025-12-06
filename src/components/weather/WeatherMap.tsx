import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl, { Map as MlMap, Marker, Popup, LngLatBounds } from "maplibre-gl";
import { GeocodingControl } from "@maptiler/geocoding-control/maplibregl";
import { Button } from "@/components/ui/button";
import { Crosshair } from "lucide-react";
import type { WeatherAlert } from "@/types";

type LatLng = { lat: number; lng: number };

interface WeatherMapProps {
  alerts: WeatherAlert[];
  apiKey?: string;
  height?: string;
  defaultCenter?: LatLng;
  defaultZoom?: number;
}

export default function WeatherMap({
  alerts,
  apiKey,
  height = "500px",
  defaultCenter = { lat: 21.0278, lng: 105.8342 },
  defaultZoom = 6,
}: WeatherMapProps) {
  const key = apiKey || import.meta.env.VITE_MAPTILER_API_KEY;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MlMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const [ready, setReady] = useState(false);

  const center = useMemo(() => defaultCenter, [defaultCenter]);

  const alertMarkers = useMemo(
    () =>
      alerts
        .filter((a) => a.lat != null && a.lng != null)
        .map((a) => ({
          id: a.id,
          lat: a.lat as number,
          lng: a.lng as number,
          title: `${a.type} - ${a.location}`,
          description: a.description,
          date: a.date,
          severity: a.severity,
        })),
    [alerts]
  );

  useEffect(() => {
    if (!containerRef.current || !key) return;

    // 1) BỎ attributionControl khỏi options
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${key}`,
      center: [center.lng, center.lat],
      zoom: defaultZoom,
      // attributionControl: true, // ❌ gây lỗi -> bỏ đi
    });
    mapRef.current = map;

    // Thêm attribution control sau khi tạo map
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

    // Điều khiển zoom/rotate
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

    // Geolocate
    const geo = new maplibregl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: false,
      showUserLocation: true,
    });
    map.addControl(geo, "top-right");

    // 2) GeocodingControl (bản maplibregl) KHÔNG truyền maplibregl vào options
    const geocoder = new GeocodingControl({
      apiKey: key,
      language: "vi",
      placeholder: "Tìm địa điểm...",
      // debounce: 200,
    });
    map.addControl(geocoder, "top-left");

    map.on("load", () => setReady(true));

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (alertMarkers.length === 0) return;

    const bounds = new LngLatBounds();

    alertMarkers.forEach((m) => {
      const popupHTML = `
        <div style="font-size:12px; max-width:220px">
          <div style="font-weight:600">${m.title}</div>
          <div style="color:#666; margin-top:4px">${m.description ?? ""}</div>
          <div style="color:#666; margin-top:6px; font-size:11px">Ngày: ${m.date ?? ""}</div>
        </div>
      `;
      const popup = new Popup({ offset: 16 }).setHTML(popupHTML);

      const marker = new Marker().setLngLat([m.lng, m.lat]).setPopup(popup).addTo(map);

      markersRef.current.push(marker);
      bounds.extend([m.lng, m.lat]);
    });

    if (alertMarkers.length > 1) {
      map.fitBounds(bounds, { padding: 40, maxZoom: 12, duration: 600 });
    } else if (alertMarkers.length === 1) {
      map.easeTo({ center: [alertMarkers[0].lng, alertMarkers[0].lat], zoom: 12, duration: 600 });
    }
  }, [alertMarkers, ready]);

  const handleMyLocation = () => {
    if (!navigator.geolocation || !mapRef.current) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const ll: [number, number] = [pos.coords.longitude, pos.coords.latitude];
        mapRef.current!.easeTo({ center: ll, zoom: 13, duration: 600 });
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  if (!key) {
    return (
      <div className="rounded-xl border p-4 text-sm text-muted-foreground">
        Chưa có MapTiler API Key. Nhập ở trên hoặc cấu hình biến môi trường <code>VITE_MAPTILER_API_KEY</code>.
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute left-3 top-3 z-10 flex gap-2">
        <Button size="sm" variant="secondary" onClick={handleMyLocation} className="shadow-sm" title="Vị trí của tôi">
          <Crosshair className="mr-2 h-4 w-4" />
          Vị trí của tôi
        </Button>
      </div>

      <div ref={containerRef} style={{ width: "100%", height }} className="rounded-lg overflow-hidden border" />
    </div>
  );
}
