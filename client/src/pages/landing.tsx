import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GraduationCap, MessageSquare, Users, Video } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-chart-2/5 to-chart-3/5">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-6rem)] gap-12">
          <div className="text-center space-y-6 max-w-3xl">
            <div className="flex justify-center">
              <div className="bg-primary/10 p-6 rounded-3xl">
                <GraduationCap className="w-20 h-20 text-primary" />
              </div>
            </div>
            
            <h1 className="font-heading text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent leading-tight">
              CoolSchoolClassroom
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground font-medium">
              A fun place where students and teachers connect, share, and learn together!
            </p>

            <div className="pt-4">
              <a href="/api/login">
                <Button size="lg" className="font-heading text-lg px-8 py-6" data-testid="button-login">
                  Get Started
                </Button>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
            <Card className="p-6 text-center space-y-4 hover-elevate transition-all duration-200">
              <div className="flex justify-center">
                <div className="bg-chart-1/10 p-4 rounded-2xl">
                  <MessageSquare className="w-10 h-10 text-chart-1" />
                </div>
              </div>
              <h3 className="font-heading text-lg font-semibold">Share Messages</h3>
              <p className="text-sm text-muted-foreground">
                Post updates, ask questions, and chat with your classmates
              </p>
            </Card>

            <Card className="p-6 text-center space-y-4 hover-elevate transition-all duration-200">
              <div className="flex justify-center">
                <div className="bg-chart-3/10 p-4 rounded-2xl">
                  <Video className="w-10 h-10 text-chart-3" />
                </div>
              </div>
              <h3 className="font-heading text-lg font-semibold">Watch Videos</h3>
              <p className="text-sm text-muted-foreground">
                Embed and share YouTube videos to make learning more fun
              </p>
            </Card>

            <Card className="p-6 text-center space-y-4 hover-elevate transition-all duration-200">
              <div className="flex justify-center">
                <div className="bg-chart-4/10 p-4 rounded-2xl">
                  <Users className="w-10 h-10 text-chart-4" />
                </div>
              </div>
              <h3 className="font-heading text-lg font-semibold">Join Classes</h3>
              <p className="text-sm text-muted-foreground">
                Use class codes to join your teacher's classroom instantly
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
