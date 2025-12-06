import { useState, useEffect } from "react";
import { toast } from "sonner";
import { api } from "@/services/api";
import { Post } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, FileX, CheckCircle2, XCircle, Clock, User, Image as ImageIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale/vi";
import { cn } from "@/lib/utils";

const PostsPending = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState<Set<number>>(new Set());

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await api.getPendingPosts();
      setPosts(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể tải danh sách bài đăng";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleApprove = async (postId: number) => {
    if (processingIds.has(postId)) return;

    try {
      setProcessingIds(prev => new Set(prev).add(postId));
      await api.approvePost(postId);
      toast.success("Đã duyệt bài đăng thành công");
      setPosts(prev => prev.filter(p => p.post_id !== postId));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể duyệt bài đăng";
      toast.error(message);
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    }
  };

  const handleReject = async (postId: number) => {
    if (processingIds.has(postId)) return;

    try {
      setProcessingIds(prev => new Set(prev).add(postId));
      await api.rejectPost(postId);
      toast.success("Đã từ chối bài đăng");
      setPosts(prev => prev.filter(p => p.post_id !== postId));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể từ chối bài đăng";
      toast.error(message);
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Duyệt Bài Đăng</h1>
        <p className="text-muted-foreground mt-1">Xem và duyệt các bài đăng đang chờ phê duyệt</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FileX className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-lg font-medium text-foreground">Không có bài đăng nào đang chờ duyệt</p>
          <p className="text-sm text-muted-foreground mt-2">Tất cả bài đăng đã được xử lý</p>
        </div>
      ) : (
        <div className="grid gap-6 max-w-6xl">
          {posts.map((post, index) => {
            const timeAgo = formatDistanceToNow(new Date(post.created_at), {
              addSuffix: true,
              locale: vi,
            });

            return (
              <div
                key={post.post_id}
                className={cn(
                  "bg-card rounded-lg border shadow-sm transition-all duration-300 hover:shadow-md",
                  processingIds.has(post.post_id) && "opacity-50 pointer-events-none"
                )}
                style={{
                  animationDelay: `${index * 0.1}s`,
                  animation: "fadeInUp 0.4s ease-out",
                }}
              >
                <div className="grid md:grid-cols-2 gap-0">
                  {/* Bên trái: Thông tin bài đăng */}
                  <div className="p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 ring-2 ring-background">
                        <AvatarImage src={post.author_avatar || undefined} alt={post.author_name} />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {post.author_name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{post.author_name}</span>
                          <Badge className="bg-yellow-500 hover:bg-yellow-600">Chờ duyệt</Badge>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{timeAgo}</span>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="text-foreground whitespace-pre-wrap break-words">
                      {post.content}
                    </div>

                    {/* Stats */}
                    {(post.like_count !== undefined || post.comment_count !== undefined) && (
                      <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2 border-t">
                        {post.like_count !== undefined && post.like_count > 0 && (
                          <span>❤️ {post.like_count}</span>
                        )}
                        {post.comment_count !== undefined && post.comment_count > 0 && (
                          <span>💬 {post.comment_count} bình luận</span>
                        )}
                        {post.share_count !== undefined && post.share_count > 0 && (
                          <span>🔗 {post.share_count} chia sẻ</span>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        onClick={() => handleApprove(post.post_id)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white transition-all duration-200 hover:scale-105"
                        disabled={processingIds.has(post.post_id)}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Duyệt
                      </Button>
                      <Button
                        onClick={() => handleReject(post.post_id)}
                        variant="destructive"
                        className="flex-1 transition-all duration-200 hover:scale-105"
                        disabled={processingIds.has(post.post_id)}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Từ chối
                      </Button>
                    </div>
                  </div>

                  {/* Bên phải: Hình ảnh */}
                  <div className="bg-muted/30 p-6 flex items-center justify-center border-l md:border-l md:border-t-0 border-t">
                    {post.image_url ? (
                      <div className="relative w-full h-full min-h-[300px] rounded-lg overflow-hidden bg-muted">
                        <img
                          src={post.image_url}
                          alt="Post image"
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center space-y-4 py-12">
                        <div className="w-32 h-32 rounded-lg bg-muted flex items-center justify-center">
                          <ImageIcon className="h-16 w-16 text-muted-foreground/50" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">Không có hình ảnh</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Bài đăng này không kèm hình ảnh
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PostsPending;

