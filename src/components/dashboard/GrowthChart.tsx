import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

interface GrowthChartData {
  month: string;
  owners: number;
  hives: number;
}

interface GrowthChartProps {
  data: GrowthChartData[];
}

const GrowthChart = ({ data }: GrowthChartProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Xu Hướng Tăng Trưởng</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
            <YAxis stroke="hsl(var(--muted-foreground))" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: "hsl(var(--card))", 
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)"
              }} 
            />
            <Line type="monotone" dataKey="owners" stroke="hsl(var(--primary))" strokeWidth={2} name="Người Nuôi Ong" />
            <Line type="monotone" dataKey="hives" stroke="hsl(var(--accent))" strokeWidth={2} name="Tổ Ong" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default GrowthChart;
