import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { PostWithUser } from "@shared/schema";
import { YouTubeEmbed } from "./YouTubeEmbed";
import { formatDistanceToNow } from "date-fns";

interface PostCardProps {
  post: PostWithUser;
  isTeacher?: boolean;
}

export function PostCard({ post, isTeacher = false }: PostCardProps) {
  const userInitials = `${post.user.firstName?.[0] || ''}${post.user.lastName?.[0] || ''}`.toUpperCase() || '?';
  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });

  return (
    <Card data-testid={`card-post-${post.id}`} className="overflow-hidden">
      <CardHeader className="space-y-3 pb-3">
        <div className="flex items-start gap-3">
          <Avatar className="w-10 h-10 shrink-0">
            <AvatarImage src={post.user.profileImageUrl || undefined} className="object-cover" />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-medium truncate" data-testid={`text-post-author-${post.id}`}>
                {post.user.firstName} {post.user.lastName}
              </p>
              {isTeacher && (
                <Badge variant="default" className="shrink-0 text-xs">
                  Teacher
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground" data-testid={`text-post-time-${post.id}`}>
              {timeAgo}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-0">
        <p className="text-sm whitespace-pre-wrap break-words" data-testid={`text-post-content-${post.id}`}>
          {post.content}
        </p>
        
        {post.youtubeUrl && (
          <YouTubeEmbed url={post.youtubeUrl} />
        )}
      </CardContent>
    </Card>
  );
}
