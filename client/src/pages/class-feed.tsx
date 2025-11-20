import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Header } from "@/components/Header";
import { PostCard } from "@/components/PostCard";
import { PostComposer } from "@/components/PostComposer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ClassWithDetails, PostWithUser } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function ClassFeed() {
  const params = useParams<{ id: string }>();
  const classId = params.id!;
  const { user } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const { data: classData, isLoading: isLoadingClass } = useQuery<ClassWithDetails>({
    queryKey: ["/api/classes", classId],
  });

  const { data: posts, isLoading: isLoadingPosts } = useQuery<PostWithUser[]>({
    queryKey: ["/api/classes", classId, "posts"],
  });

  const isTeacher = user?.id === classData?.teacherId;
  const teacherInitials = `${classData?.teacher.firstName?.[0] || ''}${classData?.teacher.lastName?.[0] || ''}`.toUpperCase() || 'T';

  const copyClassCode = () => {
    if (classData?.classCode) {
      navigator.clipboard.writeText(classData.classCode);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Class code copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoadingClass) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Skeleton className="h-32 w-full mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
      </div>
    );
  }

  if (!classData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <h2 className="font-heading text-2xl font-semibold mb-2">Class not found</h2>
            <p className="text-muted-foreground">This class doesn't exist or you don't have access to it.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
            <div>
              <h1 className="font-heading text-4xl font-bold mb-2" data-testid="heading-class-name">
                {classData.name}
              </h1>
              {classData.description && (
                <p className="text-muted-foreground" data-testid="text-class-description">
                  {classData.description}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-lg px-4 py-2 font-mono" data-testid="badge-class-code">
                {classData.classCode}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                onClick={copyClassCode}
                data-testid="button-copy-code"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Avatar className="w-6 h-6">
                <AvatarImage src={classData.teacher.profileImageUrl || undefined} className="object-cover" />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                  {teacherInitials}
                </AvatarFallback>
              </Avatar>
              <span data-testid="text-teacher-name">
                {classData.teacher.firstName} {classData.teacher.lastName}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span data-testid="text-member-count">{classData._count?.memberships || 0} members</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <PostComposer classId={classId} />

            {isLoadingPosts ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-48 w-full" />
                ))}
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="space-y-4" data-testid="list-posts">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    isTeacher={post.userId === classData.teacherId}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-16 text-center">
                  <p className="text-muted-foreground">
                    No posts yet. Be the first to share something!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">Class Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Teacher</p>
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={classData.teacher.profileImageUrl || undefined} className="object-cover" />
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {teacherInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {classData.teacher.firstName} {classData.teacher.lastName}
                      </p>
                      {classData.teacher.email && (
                        <p className="text-xs text-muted-foreground truncate">
                          {classData.teacher.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Class Code</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 bg-muted rounded-lg font-mono text-sm">
                      {classData.classCode}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyClassCode}
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium">
                    {classData._count?.memberships || 0} {(classData._count?.memberships || 0) === 1 ? 'member' : 'members'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
