import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from "recharts";
import { HiveHealthResponse } from "@/types";
import { AlertTriangle, CheckCircle2, AlertCircle, Activity } from "lucide-react";

interface HiveHealthChartProps {
  data: HiveHealthResponse;
}

const HiveHealthChart = ({ data }: HiveHealthChartProps) => {
  const COLORS = {
    HEALTHY: "#22c55e", // green
    NEED_CHECK: "#eab308", // yellow
    WEAK: "#f97316", // orange
    ALERT: "#ef4444", // red
  };

  const STATUS_LABELS = {
    HEALTHY: "Khỏe Mạnh",
    NEED_CHECK: "Cần Kiểm Tra",
    WEAK: "Yếu",
    ALERT: "Cảnh Báo",
  };

  const STATUS_ICONS = {
    HEALTHY: CheckCircle2,
    NEED_CHECK: Activity,
    WEAK: AlertCircle,
    ALERT: AlertTriangle,
  };

  const chartData = data.map((item) => ({
    name: STATUS_LABELS[item.tinh_trang],
    value: item.so_luong,
    color: COLORS[item.tinh_trang],
    status: item.tinh_trang,
  }));

  const total = data.reduce((sum, item) => sum + item.so_luong, 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            Số lượng: {data.value} tổ ({percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null; // Không hiển thị label nếu quá nhỏ

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        className="text-xs font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sức Khỏe Tổ Ong</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={CustomLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          
          <div className="grid grid-cols-2 gap-2 mt-4">
            {chartData.map((item) => {
              const Icon = STATUS_ICONS[item.status];
              return (
                <div
                  key={item.status}
                  className="flex items-center gap-2 p-2 rounded-lg bg-muted/50"
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.value} tổ</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HiveHealthChart;

