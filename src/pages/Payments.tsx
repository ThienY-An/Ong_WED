import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { api } from "@/services/api";
import { PaymentStatsResponse, PaymentUserWithDetails, UserAccount } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, DollarSign, CreditCard, Calendar, TrendingUp, User } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const Payments = () => {
  const [loading, setLoading] = useState(true);
  const [paymentStats, setPaymentStats] = useState<PaymentStatsResponse | null>(null);
  const [usersWithDetails, setUsersWithDetails] = useState<PaymentUserWithDetails[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const stats = await api.getPaymentStats();
        setPaymentStats(stats);

        // Lấy thông tin chi tiết cho từng user
        const userDetailsPromises = stats.users.map(async (user) => {
          try {
            // Lấy tất cả users để tìm user theo ID
            const usersResponse = await api.getUsers(1, 1000);
            const userDetail = usersResponse.data.find(u => u.user_id === user.user_id);
            
            return {
              ...user,
              full_name: userDetail?.full_name || null,
              email: userDetail?.email || null,
              phone: userDetail?.phone || null,
            } as PaymentUserWithDetails;
          } catch (error) {
            console.error(`Error fetching user ${user.user_id}:`, error);
            return {
              ...user,
              full_name: null,
              email: null,
              phone: null,
            } as PaymentUserWithDetails;
          }
        });

        const usersDetails = await Promise.all(userDetailsPromises);
        setUsersWithDetails(usersDetails);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Không thể tải thống kê thanh toán";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatCurrency = (amount: string) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(Number(amount));
  };

  const chartData = useMemo(() => {
    if (!paymentStats) return [];
    return [
      {
        name: "Hàng tháng",
        value: Number(paymentStats.summary.total_amount_pro_monthly),
        amount: formatCurrency(paymentStats.summary.total_amount_pro_monthly),
      },
      {
        name: "Hàng năm",
        value: Number(paymentStats.summary.total_amount_pro_yearly),
        amount: formatCurrency(paymentStats.summary.total_amount_pro_yearly),
      },
    ];
  }, [paymentStats]);

  const pieData = useMemo(() => {
    if (!paymentStats) return [];
    return [
      {
        name: "Hàng tháng",
        value: Number(paymentStats.summary.total_amount_pro_monthly),
      },
      {
        name: "Hàng năm",
        value: Number(paymentStats.summary.total_amount_pro_yearly),
      },
    ];
  }, [paymentStats]);

  const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))"];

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
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      </div>
    );
  }

  if (!paymentStats) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Không có dữ liệu thanh toán</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Quản Lý Thanh Toán</h1>
        <p className="text-muted-foreground mt-1">Thống kê và quản lý các giao dịch thanh toán</p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="transition-all hover:shadow-lg hover:scale-105 duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng Giao Dịch</CardTitle>
            <CreditCard className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{paymentStats.summary.total_transactions}</div>
            <p className="text-xs text-muted-foreground mt-1">Tổng số giao dịch</p>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-lg hover:scale-105 duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng Doanh Thu</CardTitle>
            <DollarSign className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(paymentStats.summary.total_amount)}</div>
            <p className="text-xs text-muted-foreground mt-1">Tổng số tiền đã thu</p>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-lg hover:scale-105 duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gói Hàng Tháng</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(paymentStats.summary.total_amount_pro_monthly)}</div>
            <p className="text-xs text-muted-foreground mt-1">Doanh thu gói Pro tháng</p>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-lg hover:scale-105 duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gói Hàng Năm</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(paymentStats.summary.total_amount_pro_yearly)}</div>
            <p className="text-xs text-muted-foreground mt-1">Doanh thu gói Pro năm</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="transition-all hover:shadow-lg duration-300">
          <CardHeader>
            <CardTitle>So Sánh Doanh Thu</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis 
                  tickFormatter={(value) => {
                    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                    return value.toString();
                  }}
                />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value.toString())}
                />
                <Legend />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-lg duration-300">
          <CardHeader>
            <CardTitle>Phân Bổ Doanh Thu</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value.toString())} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card className="transition-all hover:shadow-lg duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Danh Sách Người Dùng Đã Thanh Toán
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Người Dùng</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Số Giao Dịch</TableHead>
                  <TableHead className="text-right">Tổng Tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersWithDetails.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      Không có dữ liệu
                    </TableCell>
                  </TableRow>
                ) : (
                  usersWithDetails.map((user, index) => (
                    <TableRow
                      key={user.user_id}
                      className="transition-all hover:bg-muted/50 duration-200"
                      style={{
                        animationDelay: `${index * 0.05}s`,
                      }}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              {user.full_name?.charAt(0).toUpperCase() || user.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {user.full_name || user.username}
                            </span>
                            <span className="text-sm text-muted-foreground">@{user.username}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{user.email || "Không có email"}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">{user.total_transactions}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-semibold text-primary">
                          {formatCurrency(user.total_amount)}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Payments;

