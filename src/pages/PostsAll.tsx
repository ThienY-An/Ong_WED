import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@/services/api";
import { Post, PostStatus } from "@/types";
import { Loader2, FileX, Search, Filter, Eye, User, Calendar, Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale/vi";

const PostsAll = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PostStatus | "ALL">("ALL");
  const pageSize = 10;

  const fetchPosts = async () => {
    try {
      setLoading(true);
      
      // Lấy tất cả posts (lấy nhiều để filter và paginate ở client)
      const response = await api.getPosts(1, 1000);
      
      // Filter: bỏ PENDING và áp dụng status filter
      let filteredData = response.data.filter(p => {
        // Luôn bỏ PENDING
        if (p.status === "PENDING") return false;
        // Áp dụng status filter nếu không phải "ALL"
        if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
        return true;
      });
      
      // Tính total trước khi paginate
      setTotalPosts(filteredData.length);
      
      // Paginate: tính startIndex và endIndex
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = filteredData.slice(startIndex, endIndex);
      
      setPosts(paginatedData);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể tải danh sách bài đăng";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentPage, statusFilter]);

  const filteredPosts = useMemo(() => {
    if (!searchQuery) return posts;
    const query = searchQuery.toLowerCase();
    return posts.filter(
      post =>
        post.content.toLowerCase().includes(query) ||
        post.author_name.toLowerCase().includes(query) ||
        post.author_username.toLowerCase().includes(query)
    );
  }, [posts, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(totalPosts / pageSize));
  const showPagination = totalPages > 1 && !searchQuery;

  const paginationRange = useMemo(() => {
    if (!showPagination) return [];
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
  }, [currentPage, showPagination, totalPages]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Tất Cả Bài Đăng</h1>
        <p className="text-muted-foreground mt-1">Xem và quản lý tất cả bài đăng trong hệ thống</p>
      </div>

      <div className="flex gap-4 flex-col sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Tìm kiếm theo nội dung, tác giả..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2 sm:w-48">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={(value) => {
            setStatusFilter(value as PostStatus | "ALL");
            setCurrentPage(1);
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Lọc theo trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả</SelectItem>
              <SelectItem value="APPROVED">Đã duyệt</SelectItem>
              <SelectItem value="REJECTED">Đã từ chối</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FileX className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-lg font-medium text-foreground">
            {searchQuery ? "Không tìm thấy kết quả" : "Không có bài đăng nào"}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {searchQuery ? "Thử tìm kiếm với từ khóa khác" : "Chưa có bài đăng nào trong hệ thống"}
          </p>
        </div>
      ) : (
        <>
          <div className="border rounded-lg bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tác giả</TableHead>
                  <TableHead>Nội dung</TableHead>
                  <TableHead className="w-[120px]">Hình ảnh</TableHead>
                  <TableHead className="w-[120px]">Trạng thái</TableHead>
                  <TableHead className="w-[150px]">Thời gian</TableHead>
                  <TableHead className="w-[100px]">Thống kê</TableHead>
                  <TableHead className="w-[100px]">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPosts.map((post) => {
                  const timeAgo = formatDistanceToNow(new Date(post.created_at), {
                    addSuffix: true,
                    locale: vi,
                  });

                  const getStatusBadge = () => {
                    switch (post.status) {
                      case "APPROVED":
                        return <Badge className="bg-green-500 hover:bg-green-600">Đã duyệt</Badge>;
                      case "REJECTED":
                        return <Badge className="bg-red-500 hover:bg-red-600">Đã từ chối</Badge>;
                      case "PENDING":
                        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Chờ duyệt</Badge>;
                      default:
                        return null;
                    }
                  };

                  const truncatedContent = post.content.length > 100
                    ? post.content.substring(0, 100) + "..."
                    : post.content;

                  return (
                    <TableRow
                      key={post.post_id}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => {
                        if (post.status !== "PENDING") {
                          navigate(`/posts/${post.post_id}`);
                        }
                      }}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div className="flex flex-col">
                            <span className="font-medium text-sm">{post.author_name}</span>
                            <span className="text-xs text-muted-foreground">@{post.author_username}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-md">
                          <p className="text-sm line-clamp-2">{truncatedContent}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {post.image_url ? (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <ImageIcon className="h-4 w-4" />
                            <span className="text-xs">Có</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>{getStatusBadge()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{timeAgo}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                          {post.like_count !== undefined && (
                            <span>❤️ {post.like_count}</span>
                          )}
                          {post.comment_count !== undefined && (
                            <span>💬 {post.comment_count}</span>
                          )}
                          {post.share_count !== undefined && post.share_count > 0 && (
                            <span>🔗 {post.share_count}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (post.status !== "PENDING") {
                              navigate(`/posts/${post.post_id}`);
                            }
                          }}
                          disabled={post.status === "PENDING"}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Xem
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {showPagination && (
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
      )}
    </div>
  );
};

export default PostsAll;

