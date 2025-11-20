import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Users, MessageSquare } from "lucide-react";
import type { ClassWithDetails } from "@shared/schema";
import { Link } from "wouter";

interface ClassCardProps {
  classData: ClassWithDetails;
  memberCount?: number;
  postCount?: number;
}

export function ClassCard({ classData, memberCount = 0, postCount = 0 }: ClassCardProps) {
  const teacherInitials = `${classData.teacher.firstName?.[0] || ''}${classData.teacher.lastName?.[0] || ''}`.toUpperCase() || 'T';

  return (
    <Link href={`/class/${classData.id}`}>
      <Card 
        className="hover-elevate active-elevate-2 cursor-pointer transition-all duration-200 h-full"
        data-testid={`card-class-${classData.id}`}
      >
        <CardHeader className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <CardTitle className="font-heading text-xl truncate" data-testid={`text-class-name-${classData.id}`}>
                {classData.name}
              </CardTitle>
              {classData.description && (
                <CardDescription className="mt-1 line-clamp-2">
                  {classData.description}
                </CardDescription>
              )}
            </div>
            <Badge variant="secondary" className="shrink-0" data-testid={`badge-class-code-${classData.id}`}>
              {classData.classCode}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={classData.teacher.profileImageUrl || undefined} className="object-cover" />
              <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                {teacherInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" data-testid={`text-teacher-name-${classData.id}`}>
                {classData.teacher.firstName} {classData.teacher.lastName}
              </p>
              <p className="text-xs text-muted-foreground">Teacher</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span data-testid={`text-member-count-${classData.id}`}>{memberCount}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" />
              <span data-testid={`text-post-count-${classData.id}`}>{postCount}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
