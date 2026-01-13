import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { api } from "@/services/api";
import { PaymentStatsResponse, TransactionDetail, Transaction } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, DollarSign, CreditCard, Calendar, TrendingUp, Receipt, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const Payments = () => {
  const [loading, setLoading] = useState(true);
  const [paymentStats, setPaymentStats] = useState<PaymentStatsResponse | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [transactionDialogOpen, setTransactionDialogOpen] = useState(false);
  const [transactionDetail, setTransactionDetail] = useState<TransactionDetail | null>(null);
  const [loadingTransaction, setLoadingTransaction] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [stats, transactionsResponse] = await Promise.all([
          api.getPaymentStats(),
          api.getTransactions(),
        ]);

        setPaymentStats(stats);

        if (transactionsResponse.status && transactionsResponse.data) {
          setTransactions(transactionsResponse.data);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Không thể tải thống kê thanh toán";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(Number(amount));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
      case "success":
        return <Badge className="bg-green-500 hover:bg-green-600">Hoàn thành</Badge>;
      case "pending":
        return <Badge variant="secondary" className="bg-yellow-500 hover:bg-yellow-600 text-white">Hết hạn</Badge>;
      case "failed":
        return <Badge variant="destructive">Thất bại</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "pro_yearly":
        return <Badge className="bg-purple-500 hover:bg-purple-600">Pro Năm</Badge>;
      case "pro_monthly":
        return <Badge className="bg-blue-500 hover:bg-blue-600">Pro Tháng</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  const handleViewTransaction = async (transactionId: number) => {
    setTransactionDialogOpen(true);
    setLoadingTransaction(true);
    try {
      const response = await api.getTransactionDetail(transactionId);
      if (response.status && response.data) {
        setTransactionDetail(response.data);
      } else {
        toast.error("Không tìm thấy giao dịch");
        setTransactionDetail(null);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể tải chi tiết giao dịch";
      toast.error(message);
      setTransactionDetail(null);
    } finally {
      setLoadingTransaction(false);
    }
  };

  const handleCloseDialog = () => {
    setTransactionDialogOpen(false);
    setTransactionDetail(null);
  };

  const filteredTransactions = useMemo(() => {
    if (!searchQuery.trim()) return transactions;

    const query = searchQuery.toLowerCase();
    return transactions.filter((transaction) =>
      transaction.username.toLowerCase().includes(query) ||
      transaction.order_id.toLowerCase().includes(query) ||
      transaction.id.toString().includes(query) ||
      transaction.status.toLowerCase().includes(query) ||
      transaction.type.toLowerCase().includes(query)
    );
  }, [transactions, searchQuery]);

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
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value.toString())} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table with Search */}
      <Card className="transition-all hover:shadow-lg duration-300">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Danh Sách Giao Dịch
            </CardTitle>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm theo tên, mã đơn, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Người Dùng</TableHead>
                  <TableHead>Mã Đơn Hàng</TableHead>
                  <TableHead>Loại Gói</TableHead>
                  <TableHead className="text-right">Số Tiền</TableHead>
                  <TableHead>Trạng Thái</TableHead>
                  <TableHead>Ngày Tạo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      {searchQuery ? "Không tìm thấy giao dịch phù hợp" : "Không có dữ liệu giao dịch"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((transaction, index) => (
                    <TableRow
                      key={transaction.id}
                      className="transition-all hover:bg-muted/50 duration-200 cursor-pointer"
                      style={{
                        animationDelay: `${index * 0.03}s`,
                      }}
                      onClick={() => handleViewTransaction(transaction.id)}
                    >
                      <TableCell className="font-medium">{transaction.id}</TableCell>
                      <TableCell>@{transaction.username}</TableCell>
                      <TableCell className="text-xs max-w-[150px] truncate" title={transaction.order_id}>
                        {transaction.order_id}
                      </TableCell>
                      <TableCell>{getTypeBadge(transaction.type)}</TableCell>
                      <TableCell className="text-right font-semibold text-primary">
                        {formatCurrency(transaction.amount)}
                      </TableCell>
                      <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(transaction.created_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          {filteredTransactions.length > 0 && (
            <p className="text-sm text-muted-foreground mt-3">
              Hiển thị {filteredTransactions.length} giao dịch {searchQuery && `(tìm kiếm: "${searchQuery}")`}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Transaction Detail Dialog */}
      <Dialog open={transactionDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Chi Tiết Giao Dịch
            </DialogTitle>
          </DialogHeader>
          {loadingTransaction ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : transactionDetail ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">ID Giao Dịch</p>
                  <p className="font-medium">{transactionDetail.id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Trạng Thái</p>
                  {getStatusBadge(transactionDetail.status)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Người Dùng</p>
                  <p className="font-medium">{transactionDetail.username}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium text-sm">{transactionDetail.email}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Mã Đơn Hàng</p>
                <p className="font-medium text-sm break-all">{transactionDetail.order_id}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Số Tiền</p>
                  <p className="font-bold text-primary text-lg">{formatCurrency(transactionDetail.amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Loại Gói</p>
                  {getTypeBadge(transactionDetail.type)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Mã Ngân Hàng</p>
                  <p className="font-medium">{transactionDetail.bank_code || "—"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Mã Phản Hồi</p>
                  <p className="font-medium">{transactionDetail.response_code || "—"}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Ngày Tạo</p>
                <p className="font-medium">{formatDate(transactionDetail.created_at)}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Không tìm thấy thông tin giao dịch</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Payments;
