import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/services/api";
import { FarmerStatistic, BeekeeperProduction } from "@/types";
import StatisticsTable from "@/components/statistics/StatisticsTable";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";

const Statistics = () => {
  const [beekeeperData, setBeekeeperData] = useState<BeekeeperProduction[]>([]);
  const [summary, setSummary] = useState({
    total_beekeepers: 0,
    total_hives: 0,
    total_honey_kg: 0,
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await api.getBeekeepersProduction();
        setBeekeeperData(response.data);
        setSummary(response.summary);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Không thể tải dữ liệu thống kê";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Convert BeekeeperProduction to FarmerStatistic
  const convertToFarmerStatistic = (beekeeper: BeekeeperProduction): FarmerStatistic => ({
    id: beekeeper.user_id,
    name: beekeeper.full_name,
    hives: beekeeper.hive_count,
    totalOutput: beekeeper.total_honey_kg,
    avgOutput: beekeeper.avg_honey_per_hive_kg,
    lastHarvest: beekeeper.last_harvest_date 
      ? new Date(beekeeper.last_harvest_date).toLocaleDateString("vi-VN")
      : "Chưa có",
    status: beekeeper.is_active === 1 ? "active" : "inactive",
  });

  // Filter by status
  const filteredData = useMemo(() => {
    if (statusFilter === "all") return beekeeperData;
    return beekeeperData.filter(
      (item) => (statusFilter === "active" ? item.is_active === 1 : item.is_active === 0)
    );
  }, [beekeeperData, statusFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredData.slice(startIndex, endIndex).map(convertToFarmerStatistic);
  }, [filteredData, currentPage, pageSize]);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  const handleExport = (format: string) => {
    toast.success(`Đang xuất báo cáo dạng ${format}...`);
  };

  const paginationRange = useMemo(() => {
    if (totalPages <= 6) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | "start-ellipsis" | "end-ellipsis")[] = [1];
    const leftSibling = Math.max(currentPage - 1, 2);
    const rightSibling = Math.min(currentPage + 1, totalPages - 1);

    if (leftSibling > 2) {
      pages.push("start-ellipsis");
    }

    for (let i = leftSibling; i <= rightSibling; i += 1) {
      pages.push(i);
    }

    if (rightSibling < totalPages - 1) {
      pages.push("end-ellipsis");
    }

    pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Thống Kê</h1>
          <p className="text-muted-foreground mt-1">Thống kê chi tiết sản lượng của người nuôi ong</p>
        </div>
        <Button variant="outline" onClick={() => handleExport("Excel")}>
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          Xuất Excel
        </Button>
      </div>

      <div className="flex gap-4 items-center">
        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Lọc theo trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất Cả ({beekeeperData.length})</SelectItem>
            <SelectItem value="active">
              Hoạt Động ({beekeeperData.filter((item) => item.is_active === 1).length})
            </SelectItem>
            <SelectItem value="inactive">
              Không Hoạt Động ({beekeeperData.filter((item) => item.is_active === 0).length})
            </SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Hiển thị {paginatedData.length} / {filteredData.length} người nuôi ong
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tổng Người Nuôi Ong</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{summary.total_beekeepers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tổng Tổ Ong</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{summary.total_hives}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tổng Sản Lượng (kg)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {parseFloat(summary.total_honey_kg.toString()).toLocaleString("vi-VN")}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chi Tiết Sản Lượng Người Nuôi Ong</CardTitle>
        </CardHeader>
        <CardContent>
          {paginatedData.length > 0 ? (
            <>
              <StatisticsTable data={paginatedData} />
              {totalPages > 1 && (
                <Pagination className="mt-6">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                        onClick={(event) => {
                          event.preventDefault();
                          if (currentPage > 1) {
                            setCurrentPage(currentPage - 1);
                          }
                        }}
                      />
                    </PaginationItem>
                    {paginationRange.map((page, index) => (
                      <PaginationItem key={`${page}-${index}`}>
                        {typeof page === "number" ? (
                          <PaginationLink
                            href="#"
                            isActive={page === currentPage}
                            onClick={(event) => {
                              event.preventDefault();
                              setCurrentPage(page);
                            }}
                          >
                            {page}
                          </PaginationLink>
                        ) : (
                          <PaginationEllipsis />
                        )}
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                        onClick={(event) => {
                          event.preventDefault();
                          if (currentPage < totalPages) {
                            setCurrentPage(currentPage + 1);
                          }
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Không có dữ liệu để hiển thị</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Statistics;
