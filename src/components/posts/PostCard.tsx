import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Post } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Heart, MessageCircle, Share2, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale/vi";
import { cn } from "@/lib/utils";

interface PostCardProps {
  post: Post;
  showActions?: boolean;
  onApprove?: (postId: number) => void;
  onReject?: (postId: number) => void;
  className?: string;
  clickable?: boolean;
}

const PostCard = ({ post, showActions = false, onApprove, onReject, className, clickable = true }: PostCardProps) => {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleCardClick = () => {
    if (clickable && post.status !== "PENDING" && !showActions) {
      navigate(`/posts/${post.post_id}`);
    }
  };

  const handleApprove = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onApprove?.(post.post_id);
      setIsAnimating(false);
    }, 200);
  };

  const handleReject = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onReject?.(post.post_id);
      setIsAnimating(false);
    }, 200);
  };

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

  const timeAgo = formatDistanceToNow(new Date(post.created_at), {
    addSuffix: true,
    locale: vi,
  });

  return (
    <div
      className={cn(
        "bg-card rounded-lg border shadow-sm transition-all duration-300 hover:shadow-md",
        isAnimating && "scale-95 opacity-50",
        clickable && post.status !== "PENDING" && !showActions && "cursor-pointer",
        className
      )}
      style={{
        animation: "fadeInUp 0.4s ease-out",
      }}
      onClick={handleCardClick}
    >
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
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
        <div className="text-foreground whitespace-pre-wrap break-words">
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
        {(post.like_count !== undefined || post.comment_count !== undefined) && (
          <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2 border-t">
            {post.like_count !== undefined && post.like_count > 0 && (
              <div className="flex items-center gap-1">
                <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                <span>{post.like_count}</span>
              </div>
            )}
            {post.comment_count !== undefined && post.comment_count > 0 && (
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
        )}

        {/* Action Buttons */}
        {showActions && (
          <div className="flex gap-2 pt-2 border-t">
            <Button
              onClick={handleApprove}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white transition-all duration-200 hover:scale-105"
              disabled={isAnimating}
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Duyệt
            </Button>
            <Button
              onClick={handleReject}
              variant="destructive"
              className="flex-1 transition-all duration-200 hover:scale-105"
              disabled={isAnimating}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Từ chối
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCard;

