import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area } from "recharts";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: string;
  data: { value: number }[];
  clickable?: boolean;
  onClick?: () => void;
}

const StatCard = ({ title, value, change, icon: Icon, color, data, clickable, onClick }: StatCardProps) => {
  return (
    <Card 
      className={`transition-all hover:shadow-md ${clickable ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">
          <span className={change.startsWith("+") ? "text-primary" : "text-destructive"}>
            {change}
          </span>
          {" "}so với tháng trước
        </p>
        <ResponsiveContainer width="100%" height={40} className="mt-2">
          <AreaChart data={data}>
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={color.includes('primary') ? 'hsl(var(--primary))' : color.includes('accent') ? 'hsl(var(--accent))' : 'hsl(var(--destructive))'} 
              fill={color.includes('primary') ? 'hsl(var(--primary))' : color.includes('accent') ? 'hsl(var(--accent))' : 'hsl(var(--destructive))'} 
              fillOpacity={0.2}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default StatCard;
