import { Comment } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale/vi";
import { cn } from "@/lib/utils";

interface CommentCardProps {
  comment: Comment;
  className?: string;
}

const CommentCard = ({ comment, className }: CommentCardProps) => {
  const timeAgo = formatDistanceToNow(new Date(comment.created_at), {
    addSuffix: true,
    locale: vi,
  });

  return (
    <div
      className={cn(
        "flex gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors duration-200",
        className
      )}
    >
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarImage src={comment.author_avatar || undefined} alt={comment.author_name} />
        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
          {comment.author_name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="bg-muted rounded-2xl px-4 py-2 inline-block max-w-full">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-semibold text-sm text-foreground">{comment.author_name}</span>
            <span className="text-xs text-muted-foreground">{timeAgo}</span>
          </div>
          <p className="text-sm text-foreground whitespace-pre-wrap break-words">
            {comment.comment}
          </p>
        </div>
        {comment.like_count !== undefined && comment.like_count > 0 && (
          <div className="flex items-center gap-1 mt-1 ml-4">
            <Heart className="h-3 w-3 fill-red-500 text-red-500" />
            <span className="text-xs text-muted-foreground">{comment.like_count}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentCard;

