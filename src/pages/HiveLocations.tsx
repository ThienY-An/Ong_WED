import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Building2, Package, AlertTriangle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import maplibregl, { Map as MlMap, Marker, Popup, LngLatBounds } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { api } from "@/services/api";
import type { HiveLocationData, Hive, FarmStatsResponse } from "@/types";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * MapLibre (FREE) + 3 marker Hà Nội để bypass sai long/lat.
 * - Dùng MapTiler nếu có VITE_MAPTILER_API_KEY; không có thì fallback Carto Positron.
 * - Marker có label luôn hiện, click mở popup chi tiết.
 * - Fix lỗi center: truyền dạng [lng, lat] và KHÔNG set attributionControl trong constructor.
 */
const USE_FAKE_HANOI = true;

const HANOI_FAKE_HIVES: Hive[] = [
  { id: 1231, name: "Hồ Gươm",  lat: 21.0285, lng: 105.8542, beeCount: 120_000, status: "healthy" as const,  lastInspection: "2025-10-20" },
  { id: 1232, name: "Hồ Tây",   lat: 21.0470, lng: 105.8260, beeCount: 98_500,  status: "warning" as const,  lastInspection: "2025-10-25" },
  { id: 1233, name: "Mỹ Đình",  lat: 21.0132, lng: 105.7705, beeCount: 76_200,  status: "critical" as const, lastInspection: "2025-10-28" },
];

export default function HiveLocations() {
  const { ownerId } = useParams();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MlMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<HiveLocationData | null>(null);
  const [farmStats, setFarmStats] = useState<FarmStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const key = (import.meta as any).env?.VITE_MAPTILER_API_KEY as string | undefined;
  const styleUrl = key
    ? `https://api.maptiler.com/maps/streets-v2/style.json?key=${key}`
    : "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"; // free fallback

  // Load data from API
  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);
        // Always use farm_id = 1 as specified
        const statsData = await api.getFarmStats(1);
        setFarmStats(statsData);

        // Convert API data to HiveLocationData format
        const farm = statsData.data.farm;
        const hives = statsData.data.hives || [];
        
        // Convert API hives to Hive format if available
        const convertedHives: Hive[] = hives.length > 0 
          ? hives.map((hive: any, index: number) => ({
              id: hive.hive_id || index + 1,
              name: hive.name || `Tổ Ong ${index + 1}`,
              lat: parseFloat(hive.lat || farm.lat || "21.0278"),
              lng: parseFloat(hive.lng || farm.lng || "105.8342"),
              beeCount: hive.bee_count || 0,
              status: (hive.status || "healthy") as "healthy" | "warning" | "critical",
              lastInspection: hive.last_inspection || new Date().toISOString().split('T')[0],
            }))
          : USE_FAKE_HANOI ? HANOI_FAKE_HIVES : [];

        const effective: HiveLocationData = {
          owner: farm.farm_name || ownerId || "Trại Ong",
          hives: convertedHives,
        };
        setData(effective);
      } catch (error) {
        console.error("Error loading farm stats:", error);
        toast.error("Không thể tải thông tin trại ong");
        // Fallback to fake data
        const effective: HiveLocationData = {
          owner: ownerId || "Trại Ong",
          hives: HANOI_FAKE_HIVES,
        };
        setData(effective);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [ownerId]);

  // Init map (no attributionControl here)
  useEffect(() => {
    if (!containerRef.current || !data || mapRef.current) return;

    const initialCenter: [number, number] = data.hives.length
      ? [data.hives[0].lng, data.hives[0].lat]
      : [105.8342, 21.0278]; // Hà Nội

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: initialCenter, // [lng, lat]
      zoom: 11,
    });

    // Add controls AFTER creation
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

    map.on("load", () => setReady(true));
    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [data, styleUrl]);

  // Render markers with visible labels
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !data) return;

    // clear old
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const bounds = new LngLatBounds();

    data.hives.forEach((hive) => {
      const color = hive.status === "healthy" ? "#3CC18E" : hive.status === "warning" ? "#FFC107" : "#F44336";

      // Marker + label (like example): a colored dot plus a white pill label to the right
      const wrapper = document.createElement("div");
      wrapper.style.display = "flex";
      wrapper.style.alignItems = "center";
      wrapper.style.transform = "translateY(-6px)"; // lift a bit

      const dot = document.createElement("div");
      dot.style.width = "12px";
      dot.style.height = "12px";
      dot.style.borderRadius = "9999px";
      dot.style.boxShadow = "0 0 0 2px #fff";
      dot.style.background = color;

      const label = document.createElement("div");
      label.textContent = hive.name;
      label.style.marginLeft = "8px";
      label.style.fontSize = "12px";
      label.style.fontWeight = "600";
      label.style.padding = "2px 6px";
      label.style.background = "#ffffff";
      label.style.border = "1px solid rgba(0,0,0,0.1)";
      label.style.borderRadius = "9999px";
      label.style.whiteSpace = "nowrap";
      label.style.boxShadow = "0 1px 2px rgba(0,0,0,0.06)";

      wrapper.appendChild(dot);
      wrapper.appendChild(label);

      const popupHTML = `
        <div style="font-size:12px; max-width:240px">
          <div style="font-weight:700; font-size:13px">${hive.name}</div>
          <div style="color:#666; margin-top:4px">Ong: ${hive.beeCount.toLocaleString()}</div>
          <div style="color:#666; margin-top:6px; font-size:11px">Lần kiểm tra: ${hive.lastInspection}</div>
          <div style="margin-top:6px">${hive.lat.toFixed(5)}, ${hive.lng.toFixed(5)}</div>
        </div>`;

      const popup = new Popup({ offset: 16 }).setHTML(popupHTML);

      const marker = new Marker({ element: wrapper })
        .setLngLat([hive.lng, hive.lat])
        .setPopup(popup)
        .addTo(map);

      // Label/marker click opens popup
      wrapper.addEventListener("click", () => marker.togglePopup());

      markersRef.current.push(marker);
      bounds.extend([hive.lng, hive.lat]);
    });

    if (data.hives.length > 1) {
      map.fitBounds(bounds, { padding: 40, maxZoom: 13, duration: 600 });
    } else if (data.hives.length === 1) {
      map.easeTo({ center: [data.hives[0].lng, data.hives[0].lat], zoom: 13, duration: 600 });
    } else if (farmStats?.data.farm) {
      // If no hives, center on farm location
      const farm = farmStats.data.farm;
      const farmLat = parseFloat(farm.lat);
      const farmLng = parseFloat(farm.lng);
      if (!isNaN(farmLat) && !isNaN(farmLng)) {
        map.easeTo({ center: [farmLng, farmLat], zoom: 13, duration: 600 });
      }
    }
  }, [data, ready]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[440px] w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <p>Không tìm thấy thông tin trại ong</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const farm = farmStats?.data.farm;
  const summary = farmStats?.data.summary;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {farm?.farm_name || data.owner}
          </h1>
          <p className="text-muted-foreground mt-1">
            {farm?.address || "Thông tin vị trí trại ong"}
          </p>
        </div>
        {(!farmStats || data.hives.length === 0 || USE_FAKE_HANOI) && (
          <Badge variant="secondary" className="ml-auto">Đang dùng dữ liệu mẫu</Badge>
        )}
      </div>

      {/* Farm Info Cards */}
      {farm && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Thông Tin Trại</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground">Tên Trại</p>
                  <p className="text-sm font-medium">{farm.farm_name}</p>
                </div>
                {farm.address && (
                  <div>
                    <p className="text-xs text-muted-foreground">Địa Chỉ</p>
                    <p className="text-sm font-medium">{farm.address}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground">Tọa Độ</p>
                  <p className="text-sm font-medium">{farm.lat}, {farm.lng}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {summary && (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Tổng Số Tổ Ong</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{summary.total_hives}</div>
                  <p className="text-xs text-muted-foreground mt-1">Tổng số tổ ong trong trại</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Tổng Sản Lượng</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{parseFloat(summary.total_honey_kg).toLocaleString("vi-VN")} kg</div>
                  <p className="text-xs text-muted-foreground mt-1">Tổng sản lượng mật ong</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Xem địa chỉ trại ong</CardTitle>
        </CardHeader>
        <CardContent>
          <div ref={containerRef} className="w-full h-[440px] rounded-lg overflow-hidden border" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Chi Tiết Tổ Ong</CardTitle>
        </CardHeader>
        <CardContent>
          {data.hives.length > 0 ? (
            <div className="space-y-3">
              {data.hives.map((hive) => (
                <div key={hive.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">{hive.name}</p>
                      <p className="text-sm text-muted-foreground">{hive.lat.toFixed(4)}, {hive.lng.toFixed(4)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Ong</p>
                      <p className="font-semibold">{hive.beeCount.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Kiểm Tra</p>
                      <p className="text-sm">{hive.lastInspection}</p>
                    </div>
                    <Badge variant={hive.status === "healthy" ? "default" : hive.status === "warning" ? "secondary" : "destructive"}>
                      {hive.status === "healthy" ? "Khỏe Mạnh" : hive.status === "warning" ? "Cảnh Báo" : "Nghiêm Trọng"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Chưa có thông tin tổ ong nào trong trại này</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
