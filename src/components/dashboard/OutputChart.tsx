import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { MonthlyProductionData } from "@/types";

interface OutputChartProps {
  data: MonthlyProductionData[];
  year?: number;
}

const monthNames = [
  "T1", "T2", "T3", "T4", "T5", "T6",
  "T7", "T8", "T9", "T10", "T11", "T12"
];

const OutputChart = ({ data, year }: OutputChartProps) => {
  const chartData = data.map((item) => ({
    ...item,
    monthLabel: monthNames[item.month - 1] || `T${item.month}`,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Sản Lượng Hàng Tháng
          {year && <span className="text-sm font-normal text-muted-foreground ml-2">({year})</span>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="monthLabel" 
              stroke="hsl(var(--muted-foreground))"
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: "hsl(var(--card))", 
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)"
              }}
              formatter={(value: number) => [`${value} kg`, "Sản Lượng"]}
            />
            <Bar 
              dataKey="total_kg" 
              fill="hsl(var(--primary))" 
              radius={[8, 8, 0, 0]} 
              name="Sản Lượng (kg)" 
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default OutputChart;
