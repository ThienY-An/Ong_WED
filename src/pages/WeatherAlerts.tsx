import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Cloud, CloudRain, MapPin, Sun, Thermometer, Wind, Compass, Droplets } from "lucide-react";
import maplibregl, { Map } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";

// ---------- Types ----------
interface WeatherAlert {
  id: string;
  type: string;
  location: string;
  lng?: number;
  lat?: number;
}

interface ForecastPoint {
  time: string;
  temperature: number;
  precipitation: number;
  wind: number;
  humidity: number;
}

interface Forecast {
  hourly: ForecastPoint[];
  daily: ForecastPoint[];
  current?: {
    temperature: number;
    precipitation: number;
    wind: number;
    humidity: number;
    icon: string;
    summary: string;
  };
}

// Preset cities
const PRESETS = [
  { label: "Hà Nội, VN", lat: 21.028511, lon: 105.804817, theme: "sky" },
  { label: "TP.HCM, VN", lat: 10.776889, lon: 106.700806, theme: "sunset" },
  { label: "Đà Nẵng, VN", lat: 16.054407, lon: 108.202164, theme: "ocean" },
  { label: "Huế, VN", lat: 16.463713, lon: 107.590866, theme: "forest" },
  { label: "Cần Thơ, VN", lat: 10.045162, lon: 105.746857, theme: "delta" },
  { label: "Taipei, TW", lat: 25.033964, lon: 121.564468, theme: "storm" },
];

// Fake market markers in Hà Nội
const FAKE_MARKERS_HN = [
  { id: "cho-dong-xuan", name: "Chợ Đồng Xuân", lat: 21.0365, lon: 105.8480 },
  { id: "ho-hoan-kiem", name: "Hồ Hoàn Kiếm", lat: 21.0288, lon: 105.8522 },
  { id: "vincom-ba-trieu", name: "Vincom Bà Triệu", lat: 21.0132, lon: 105.8495 },
];

// Theme backgrounds
const THEME_BG: Record<string, string> = {
  sky: "from-sky-200 via-sky-300 to-sky-500",
  sunset: "from-orange-200 via-pink-300 to-rose-400",
  ocean: "from-cyan-200 via-cyan-300 to-blue-500",
  forest: "from-emerald-200 via-green-300 to-lime-400",
  delta: "from-teal-200 via-emerald-300 to-cyan-400",
  storm: "from-slate-300 via-slate-500 to-slate-700",
};

// ---------- Utilities ----------
const fmtHour = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString([], { weekday: "short" });

function toDaily(points: ForecastPoint[]): ForecastPoint[] {
  if (!points.length) return [];

  const groups: Record<string, { t: number; p: number; w: number; h: number; n: number }> = {};

  for (const p of points) {
    const dayKey = (p.time || "").slice(0, 10);
    if (!groups[dayKey]) {
      groups[dayKey] = { t: 0, p: 0, w: 0, h: 0, n: 0 };
    }
    const g = groups[dayKey];
    g.t += Number.isFinite(p.temperature) ? p.temperature : 0;
    g.p += Number.isFinite(p.precipitation) ? p.precipitation : 0;
    g.w += Number.isFinite(p.wind) ? p.wind : 0;
    g.h += Number.isFinite(p.humidity) ? p.humidity : 0;
    g.n += 1;
  }

  return Object.keys(groups)
    .sort()
    .map((day) => {
      const g = groups[day];
      const n = g.n || 1;
      return {
        time: day,
        temperature: Math.round((g.t / n) * 10) / 10,
        precipitation: Math.round((g.p / n) * 10) / 10,
        wind: Math.round((g.w / n) * 10) / 10,
        humidity: Math.round((g.h / n) * 10) / 10,
      };
    });
}

// ---------- Data loading ----------
async function loadForecast(lat: number, lon: number): Promise<Forecast> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,relative_humidity_2m,windspeed_10m&current=temperature_2m,precipitation,windspeed_10m,relative_humidity_2m&timezone=auto`;
    const r = await fetch(url);
    const j = await r.json();

    const hours: ForecastPoint[] = (j.hourly?.time || []).map((t: string, i: number) => ({
      time: t,
      temperature: j.hourly.temperature_2m?.[i] ?? 0,
      precipitation: j.hourly.precipitation?.[i] ?? 0,
      wind: j.hourly.windspeed_10m?.[i] ?? 0,
      humidity: j.hourly.relative_humidity_2m?.[i] ?? 0,
    }));

    const current = j.current ? {
      temperature: j.current.temperature_2m ?? 0,
      precipitation: j.current.precipitation ?? 0,
      wind: j.current.windspeed_10m ?? 0,
      humidity: j.current.relative_humidity_2m ?? 0,
      icon: (j.current.precipitation ?? 0) > 0.2 ? "rain" : ((j.current.temperature_2m ?? 0) > 30 ? "sun" : "cloud"),
      summary: ((j.current.precipitation ?? 0) > 0.2) ? "Mưa rải rác" : "Trời quang mây nhẹ",
    } : undefined;

    return { hourly: hours, daily: toDaily(hours), current };
  } catch (e) {
    console.error("loadForecast error", e);
    toast.error("Không lấy được dữ liệu thời tiết. Dùng dữ liệu giả lập.");
    const now = new Date();
    const hours: ForecastPoint[] = Array.from({ length: 48 }).map((_, i) => {
      const t = new Date(now.getTime() + i * 3600_000);
      return {
        time: t.toISOString(),
        temperature: 24 + Math.sin(i / 6) * 6,
        precipitation: i % 5 === 0 ? 1.2 : 0,
        wind: 2 + (i % 6),
        humidity: 60 + (i % 20),
      };
    });
    return {
      hourly: hours,
      daily: toDaily(hours),
      current: {
        temperature: 28,
        precipitation: 0,
        wind: 3,
        humidity: 65,
        icon: "sun",
        summary: "Trời nắng nhẹ"
      }
    };
  }
}

async function loadAlerts(): Promise<WeatherAlert[]> {
  try {
    return [];
  } catch (e) {
    return [];
  }
}

// ---------- Map component ----------
function WeatherMapFree({
  lat,
  lon,
  onMove,
  alerts,
  markers = [],
  onMarkerClick,
  styleUrl = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
}: {
  lat: number;
  lon: number;
  onMove?: (lat: number, lon: number) => void;
  alerts: WeatherAlert[];
  markers?: { id: string; name: string; lat: number; lon: number }[];
  onMarkerClick?: (id: string) => void;
  styleUrl?: string;
}) {
  const mapRef = useRef<Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const centerMarkerRef = useRef<maplibregl.Marker | null>(null);
  const markerRefs = useRef<globalThis.Map<string, maplibregl.Marker>>(
    new globalThis.Map()
  );
  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: [lon, lat],
      zoom: 12,
      pitch: 30,
      bearing: -10,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 120, unit: "metric" }));
    map.addControl(new maplibregl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true
    }));

    const centerMarker = new maplibregl.Marker({ color: "#0ea5e9", draggable: true })
      .setLngLat([lon, lat])
      .addTo(map)
      .setPopup(new maplibregl.Popup().setText("Điểm xem nhanh"));

    centerMarker.on("dragend", () => {
      const c = centerMarker.getLngLat();
      onMove?.(c.lat, c.lng);
    });

    map.on("moveend", () => {
      const c = map.getCenter();
      centerMarker.setLngLat(c);
      onMove?.(c.lat, c.lng);
    });

    mapRef.current = map;
    centerMarkerRef.current = centerMarker;

    return () => {
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const center = map.getCenter();
    const dist = Math.hypot(center.lat - lat, center.lng - lon);
    if (dist > 0.05) {
      map.easeTo({ center: [lon, lat], duration: 400 });
    }
    centerMarkerRef.current?.setLngLat([lon, lat]);
  }, [lat, lon]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const currentMarkers = markerRefs.current;
    const markerIds = new Set(markers.map(m => m.id));

    for (const [id, marker] of currentMarkers.entries()) {
      if (!markerIds.has(id)) {
        marker.remove();
        currentMarkers.delete(id);
      }
    }

    for (const m of markers) {
      if (currentMarkers.has(m.id)) continue;

      const el = document.createElement("div");
      el.className = "shadow-lg";
      el.style.cssText = "display:flex;align-items:center;gap:6px;background:white;padding:6px 8px;border-radius:12px;border:1px solid #e5e7eb;cursor:pointer;";

      const dot = document.createElement("div");
      dot.style.cssText = "width:10px;height:10px;border-radius:9999px;background:#ef4444;";

      const span = document.createElement("span");
      span.style.cssText = "font-size:12px;font-weight:600;color:#111827;white-space:nowrap";
      span.textContent = m.name;

      el.appendChild(dot);
      el.appendChild(span);

      el.addEventListener("click", () => onMarkerClick?.(m.id));

      const mk = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([m.lon, m.lat])
        .addTo(map)
        .setPopup(new maplibregl.Popup({ offset: 18 }).setText(m.name));

      currentMarkers.set(m.id, mk);
    }
  }, [markers, onMarkerClick]);

  return <div ref={containerRef} className="h-[420px] w-full rounded-2xl overflow-hidden ring-1 ring-slate-200" />;
}

// ---------- Header Banner ----------
function WeatherBanner({
  cityLabel,
  theme,
  current
}: {
  cityLabel: string;
  theme: string;
  current?: Forecast["current"];
}) {
  const bg = THEME_BG[theme] || THEME_BG.sky;
  return (
    <div className={`rounded-3xl p-6 md:p-8 bg-gradient-to-br ${bg} text-slate-800 shadow-xl relative overflow-hidden`}>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{cityLabel}</h1>
          <p className="text-sm md:text-base opacity-80">Bảng điều khiển thời tiết – xem theo thời gian & vị trí</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Thermometer className="h-5 w-5" />
            <span className="text-lg font-semibold">{current?.temperature ?? "--"}°C</span>
          </div>
          <div className="flex items-center gap-2">
            <Droplets className="h-5 w-5" />
            <span>{current?.humidity ?? "--"}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Wind className="h-5 w-5" />
            <span>{current?.wind ?? "--"} m/s</span>
          </div>
          {current?.icon === "rain" ? (
            <CloudRain className="h-6 w-6" />
          ) : current?.icon === "sun" ? (
            <Sun className="h-6 w-6" />
          ) : (
            <Cloud className="h-6 w-6" />
          )}
        </div>
      </div>
      <p className="mt-3 text-sm md:text-base opacity-90">{current?.summary ?? "—"}</p>
    </div>
  );
}

// ---------- Chart blocks ----------
function HourlyChart({ data }: { data: ForecastPoint[] }) {
  return (
    <Card className="shadow-sm">
      <CardHeader><CardTitle>Diễn biến theo giờ (48h)</CardTitle></CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="temp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="currentColor" stopOpacity={0.3} />
                <stop offset="95%" stopColor="currentColor" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
            <XAxis dataKey="time" tickFormatter={(v) => fmtHour(v)} minTickGap={24} />
            <YAxis yAxisId="left" domain={["auto", "auto"]} />
            <YAxis yAxisId="right" orientation="right" domain={[0, "auto"]} />
            <ReTooltip
              formatter={(v: any, n: string) => [
                v,
                n === "temperature" ? "°C" : n === "precipitation" ? "mm" : n === "wind" ? "m/s" : "%"
              ]}
              labelFormatter={(l) => fmtHour(l as string)}
            />
            <Legend />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="temperature"
              name="Nhiệt độ (°C)"
              stroke="currentColor"
              fill="url(#temp)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="precipitation"
              name="Mưa (mm)"
              strokeWidth={2}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="wind"
              name="Gió (m/s)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function DailyChart({ data }: { data: ForecastPoint[] }) {
  return (
    <Card className="shadow-sm">
      <CardHeader><CardTitle>Tổng quan theo ngày</CardTitle></CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
            <XAxis dataKey="time" tickFormatter={(v) => fmtDay(v)} />
            <YAxis />
            <ReTooltip />
            <Legend />
            <Line type="monotone" dataKey="temperature" name="Nhiệt độ (°C)" strokeWidth={2} />
            <Line type="monotone" dataKey="precipitation" name="Mưa (mm)" strokeWidth={2} />
            <Line type="monotone" dataKey="wind" name="Gió (m/s)" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// ---------- Main Page ----------
export default function WeatherDashboard() {
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [selected, setSelected] = useState(PRESETS[0]);
  const [forecast, setForecast] = useState<Forecast>({ hourly: [], daily: [] });
  const [tab, setTab] = useState("map");
  const [hourIdx, setHourIdx] = useState(0);
  const [unit, setUnit] = useState("c");

  const markers = useMemo(() => {
    return selected.label.startsWith("Hà Nội") ? FAKE_MARKERS_HN : [];
  }, [selected]);

  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const activeMarker = markers.find((m) => m.id === selectedMarkerId) || null;

  const [notifyText, setNotifyText] = useState("");
  const [notifyImage, setNotifyImage] = useState<File | null>(null);

  const themeKey = selected.theme;
  const cityLabel = selected.label;

  useEffect(() => {
    (async () => {
      const [f, a] = await Promise.all([
        loadForecast(selected.lat, selected.lon),
        loadAlerts()
      ]);
      setForecast(f);
      setAlerts(a);
      setHourIdx(0);
    })();
  }, [selected.lat, selected.lon]);

  const hourly = forecast.hourly;
  const daily = forecast.daily;
  const hour = hourly[hourIdx];

  const showTemp = (t?: number) => {
    if (t == null) return "--";
    return unit === "c" ? Math.round(t) : Math.round(t * 1.8 + 32);
  };

  const currentPreview = useMemo(() => {
    if (!hour) return forecast.current;
    return {
      temperature: hour.temperature,
      precipitation: hour.precipitation,
      wind: hour.wind,
      humidity: hour.humidity,
      icon: hour.precipitation > 0.2 ? "rain" : hour.temperature > 30 ? "sun" : "cloud",
      summary: hour.precipitation > 0.2 ? "Mưa rải rác" : "Trời quang mây nhẹ",
    };
  }, [hour, forecast.current]);

  const onSendNotify = async () => {
    if (!activeMarker) {
      toast.error("Chọn một điểm marker để gửi.");
      return;
    }
    toast.success(`Đã gửi thông báo đến: ${activeMarker.name}`);
    setNotifyText("");
    setNotifyImage(null);
  };

  return (
    <div className="space-y-6">
      <WeatherBanner cityLabel={cityLabel} theme={themeKey} current={currentPreview} />

      <Card className="shadow-sm">
        <CardContent className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="space-y-2">
            <Label>Chọn vị trí</Label>
            <Select value={selected.label} onValueChange={(val) => {
              const found = PRESETS.find((p) => p.label === val);
              if (found) setSelected(found);
            }}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Chọn thành phố" />
              </SelectTrigger>
              <SelectContent>
                {PRESETS.map((p) => (
                  <SelectItem key={p.label} value={p.label}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Xem theo thời gian</Label>
            <div className="flex items-center gap-3">
              <Tabs value={tab} onValueChange={setTab} className="w-full">
                <TabsList className="grid grid-cols-3">
                  <TabsTrigger value="map">Bản đồ</TabsTrigger>
                  <TabsTrigger value="hourly">48h</TabsTrigger>
                  <TabsTrigger value="daily">7 ngày</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Đơn vị</Label>
            <Select value={unit} onValueChange={setUnit}>
              <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="c">Celsius (°C)</SelectItem>
                <SelectItem value="f">Fahrenheit (°F)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsContent value="map" className="space-y-4">
          <WeatherMapFree
            lat={selected.lat}
            lon={selected.lon}
            alerts={alerts}
            markers={markers}
            onMarkerClick={(id) => {
              setSelectedMarkerId(id);
              const m = markers.find((x) => x.id === id);
              if (m) setSelected((s) => ({ ...s, lat: m.lat, lon: m.lon }));
            }}
            onMove={(la, lo) => setSelected((s) => ({ ...s, lat: la, lon: lo }))}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardContent className="pt-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4" />
                  Nhiệt độ: <b className="ml-auto">{showTemp(currentPreview?.temperature)}°{unit.toUpperCase()}</b>
                </div>
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4" />
                  Độ ẩm: <b className="ml-auto">{currentPreview?.humidity ?? "--"}%</b>
                </div>
                <div className="flex items-center gap-2">
                  <Wind className="h-4 w-4" />
                  Gió: <b className="ml-auto">{currentPreview?.wind ?? "--"} m/s</b>
                </div>
                <div className="flex items-center gap-2">
                  <CloudRain className="h-4 w-4" />
                  Mưa: <b className="ml-auto">{currentPreview?.precipitation ?? "--"} mm</b>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Gửi thông báo nhanh</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label>Chọn điểm</Label>
                  <Select value={selectedMarkerId ?? undefined} onValueChange={(v) => setSelectedMarkerId(v)}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder={markers.length ? "Chọn marker" : "Không có marker trong khu vực"} />
                    </SelectTrigger>
                    <SelectContent>
                      {markers.map((m) => (
                        <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Nội dung</Label>
                  <Input
                    value={notifyText}
                    onChange={(e) => setNotifyText(e.target.value)}
                    placeholder="Nhập thông báo..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Ảnh đính kèm</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNotifyImage(e.target.files?.[0] || null)}
                  />
                  {notifyImage ? (
                    <div className="text-xs text-muted-foreground">{notifyImage.name}</div>
                  ) : null}
                </div>

                <Button className="w-full" onClick={onSendNotify}>Gửi thông báo</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="hourly" className="space-y-4">
          <HourlyChart data={hourly} />

          {hourly.length > 0 && (
            <Card className="shadow-sm">
              <CardContent className="p-6 space-y-3">
                <Label>Chọn mốc giờ để xem nhanh</Label>
                <Slider
                  value={[hourIdx]}
                  max={Math.max(0, hourly.length - 1)}
                  step={1}
                  onValueChange={(v) => setHourIdx(v[0])}
                />
                <div className="text-xs text-muted-foreground">
                  {fmtHour(hourly[hourIdx]?.time || new Date().toISOString())}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="daily">
          <DailyChart data={daily} />
        </TabsContent>
      </Tabs>

      {alerts?.length ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Cảnh báo hiện tại quanh khu vực này</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {alerts.map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-muted flex items-center gap-3">
                <CloudRain className="h-5 w-5" />
                <div className="text-sm">
                  <div className="font-medium">{a.type}</div>
                  <div className="text-muted-foreground">{a.location}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}