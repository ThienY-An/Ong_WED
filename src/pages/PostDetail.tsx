import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@/services/api";
import { Post, Comment } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Heart, MessageCircle, Share2, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale/vi";
import CommentCard from "@/components/posts/CommentCard";
import { cn } from "@/lib/utils";

const PostDetail = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [displayedComments, setDisplayedComments] = useState(5);

  useEffect(() => {
    const fetchPost = async () => {
      if (!postId) return;
      try {
        setLoading(true);
        const foundPost = await api.getPost(Number(postId));
        setPost(foundPost);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Không thể tải bài đăng";
        toast.error(message);
        navigate("/posts/all");
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId, navigate]);

  useEffect(() => {
    const fetchComments = async () => {
      if (!postId) return;
      try {
        setCommentsLoading(true);
        const data = await api.getPostComments(Number(postId));
        setComments(data);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Không thể tải bình luận";
        toast.error(message);
      } finally {
        setCommentsLoading(false);
      }
    };

    if (post) {
      fetchComments();
    }
  }, [postId, post]);

  const getStatusBadge = () => {
    if (!post) return null;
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!post) {
    return null;
  }

  const timeAgo = formatDistanceToNow(new Date(post.created_at), {
    addSuffix: true,
    locale: vi,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Quay lại
      </Button>

      {/* Post Content */}
      <div className="bg-card rounded-lg border shadow-sm">
        <div className="p-6 space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 ring-2 ring-background">
                <AvatarImage src={post.author_avatar || undefined} alt={post.author_name} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {post.author_name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-lg text-foreground">{post.author_name}</span>
                  {getStatusBadge()}
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{timeAgo}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="text-foreground whitespace-pre-wrap break-words text-base">
            {post.content}
          </div>

          {/* Image */}
          {post.image_url && (
            <div className="relative rounded-lg overflow-hidden bg-muted">
              <img
                src={post.image_url}
                alt="Post image"
                className={cn(
                  "w-full h-auto object-cover transition-opacity duration-300",
                  imageLoaded ? "opacity-100" : "opacity-0"
                )}
                onLoad={() => setImageLoaded(true)}
                loading="lazy"
              />
              {!imageLoaded && (
                <div className="absolute inset-0 bg-muted animate-pulse" />
              )}
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground pt-4 border-t">
            {post.like_count !== undefined && post.like_count > 0 && (
              <div className="flex items-center gap-1">
                <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                <span>{post.like_count}</span>
              </div>
            )}
            {post.comment_count !== undefined && (
              <div className="flex items-center gap-1">
                <MessageCircle className="h-4 w-4" />
                <span>{post.comment_count} bình luận</span>
              </div>
            )}
            {post.share_count !== undefined && post.share_count > 0 && (
              <div className="flex items-center gap-1">
                <Share2 className="h-4 w-4" />
                <span>{post.share_count} chia sẻ</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-card rounded-lg border shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4 text-foreground">
            Bình luận {comments.length > 0 && `(${comments.length})`}
          </h2>

          {commentsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Chưa có bình luận nào</p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {comments.slice(0, displayedComments).map((comment, index) => (
                  <div
                    key={comment.comment_id}
                    style={{
                      animationDelay: `${index * 0.05}s`,
                    }}
                    className="animate-in fade-in slide-in-from-bottom-2"
                  >
                    <CommentCard comment={comment} />
                  </div>
                ))}
              </div>
              {comments.length > displayedComments && (
                <div className="pt-4 border-t">
                  <Button
                    variant="ghost"
                    onClick={() => setDisplayedComments(prev => prev + 5)}
                    className="w-full"
                  >
                    Hiển thị thêm ({comments.length - displayedComments} bình luận)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;

