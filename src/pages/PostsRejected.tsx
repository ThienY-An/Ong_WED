import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { api } from "@/services/api";
import { Post } from "@/types";
import PostCard from "@/components/posts/PostCard";
import { Loader2, FileX, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const PostsRejected = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const pageSize = 10;

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await api.getPosts(currentPage, pageSize, "REJECTED");
      setPosts(response.data);
      setTotalPosts(response.pagination.total);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể tải danh sách bài đăng";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentPage]);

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
  const showPagination = totalPages > 1;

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
        <h1 className="text-3xl font-bold text-foreground">Bài Đăng Đã Từ Chối</h1>
        <p className="text-muted-foreground mt-1">Xem các bài đăng đã bị từ chối</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Tìm kiếm theo nội dung, tác giả..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FileX className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-lg font-medium text-foreground">
            {searchQuery ? "Không tìm thấy kết quả" : "Không có bài đăng nào bị từ chối"}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {searchQuery ? "Thử tìm kiếm với từ khóa khác" : "Tất cả bài đăng đều hợp lệ"}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 max-w-4xl">
            {filteredPosts.map((post, index) => (
              <div
                key={post.post_id}
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                <PostCard post={post} clickable={true} />
              </div>
            ))}
          </div>

          {showPagination && !searchQuery && (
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

export default PostsRejected;

