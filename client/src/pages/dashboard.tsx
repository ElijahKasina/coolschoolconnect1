import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { ClassCard } from "@/components/ClassCard";
import { CreateClassDialog } from "@/components/CreateClassDialog";
import { JoinClassDialog } from "@/components/JoinClassDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen } from "lucide-react";
import type { ClassWithDetails } from "@shared/schema";

export default function Dashboard() {
  const { data: classes, isLoading } = useQuery<ClassWithDetails[]>({
    queryKey: ["/api/classes"],
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="font-heading text-4xl font-bold" data-testid="heading-my-classes">
                My Classes
              </h1>
              <p className="text-muted-foreground mt-2">
                View all your classes or join a new one
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <JoinClassDialog />
              <CreateClassDialog />
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-[200px] rounded-lg" />
              ))}
            </div>
          ) : classes && classes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="grid-classes">
              {classes.map((classData) => (
                <ClassCard
                  key={classData.id}
                  classData={classData}
                  memberCount={classData._count?.memberships || 0}
                  postCount={classData._count?.posts || 0}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="bg-muted/50 p-8 rounded-3xl mb-6">
                <BookOpen className="w-16 h-16 text-muted-foreground" />
              </div>
              <h3 className="font-heading text-2xl font-semibold mb-2">No classes yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md">
                Join an existing class with a code from your teacher, or create your own class to get started!
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <JoinClassDialog />
                <CreateClassDialog />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
