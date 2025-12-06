import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Hexagon, TrendingUp, AlertTriangle } from "lucide-react";
import { api } from "@/services/api";
import { MonthlyProductionData, HiveHealthResponse } from "@/types";
import StatCard from "@/components/dashboard/StatCard";
import GrowthChart from "@/components/dashboard/GrowthChart";
import OutputChart from "@/components/dashboard/OutputChart";
import HiveHealthChart from "@/components/dashboard/HiveHealthChart";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [monthlyProduction, setMonthlyProduction] = useState<MonthlyProductionData[]>([]);
  const [hiveHealth, setHiveHealth] = useState<HiveHealthResponse>([]);
  const [beekeepersSummary, setBeekeepersSummary] = useState({
    total_beekeepers: 0,
    total_hives: 0,
    total_honey_kg: 0,
  });
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch tất cả dữ liệu song song
        const [beekeepersData, monthlyData, healthData] = await Promise.all([
          api.getBeekeepersProduction(),
          api.getMonthlyProduction(currentYear),
          api.getHiveHealth(),
        ]);

        setBeekeepersSummary(beekeepersData.summary);
        setMonthlyProduction(monthlyData.data);
        setHiveHealth(healthData);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Không thể tải dữ liệu";
        toast.error(message);
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentYear]);

  // Tính toán số lượng tổ ong cần kiểm tra (NEED_CHECK + WEAK + ALERT)
  const hivesNeedingAttention = hiveHealth
    .filter(item => item.tinh_trang !== "HEALTHY")
    .reduce((sum, item) => sum + item.so_luong, 0);

  // Tạo dữ liệu mini chart cho stat cards (6 tháng gần nhất)
  const recentMonths = monthlyProduction.slice(-6).map(d => ({ value: d.total_kg }));

  const statCards = [
    { 
      title: "Tổng Người Nuôi Ong", 
      value: beekeepersSummary.total_beekeepers.toString(), 
      change: "+12%", 
      icon: Users, 
      color: "text-primary",
      data: recentMonths
    },
    { 
      title: "Tổ Ong Hoạt Động", 
      value: beekeepersSummary.total_hives.toString(), 
      change: "+8.5%", 
      icon: Hexagon, 
      color: "text-accent",
      data: recentMonths
    },
    { 
      title: "Tổng Sản Lượng (kg)", 
      value: beekeepersSummary.total_honey_kg.toLocaleString("vi-VN"), 
      change: "+15.2%", 
      icon: TrendingUp, 
      color: "text-primary",
      data: recentMonths
    },
    { 
      title: "Tổ Ong Cần Chú Ý", 
      value: hivesNeedingAttention.toString(), 
      change: "-2", 
      icon: AlertTriangle, 
      color: "text-destructive",
      data: recentMonths
    },
  ];

  // Chuyển đổi dữ liệu monthly production sang format cho GrowthChart
  const growthChartData = monthlyProduction.map((item) => ({
    month: `T${item.month}`,
    owners: beekeepersSummary.total_beekeepers, // Giữ nguyên số lượng người nuôi ong
    hives: beekeepersSummary.total_hives, // Giữ nguyên số lượng tổ ong
  }));

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-9 w-64 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Tổng Quan</h1>
        <p className="text-muted-foreground mt-1">Tổng quan hệ thống quản lý trại ong</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <GrowthChart data={growthChartData} />
        <OutputChart data={monthlyProduction} year={currentYear} />
        <HiveHealthChart data={hiveHealth} />
      </div>
    </div>
  );
};

export default Dashboard;
