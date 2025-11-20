import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Send, Video } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPostSchema, type InsertPost } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { isValidYouTubeUrl } from "@/lib/youtube";

interface PostComposerProps {
  classId: string;
}

export function PostComposer({ classId }: PostComposerProps) {
  const { toast } = useToast();

  const form = useForm<InsertPost>({
    resolver: zodResolver(insertPostSchema),
    defaultValues: {
      classId,
      content: "",
      youtubeUrl: "",
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: InsertPost) => {
      return await apiRequest("POST", `/api/classes/${classId}/posts`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes", classId, "posts"] });
      toast({
        title: "Posted!",
        description: "Your message has been shared with the class.",
      });
      form.reset({ classId, content: "", youtubeUrl: "" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertPost) => {
    const youtubeUrl = data.youtubeUrl?.trim();
    if (youtubeUrl && !isValidYouTubeUrl(youtubeUrl)) {
      toast({
        title: "Invalid YouTube URL",
        description: "Please enter a valid YouTube link.",
        variant: "destructive",
      });
      return;
    }
    createPostMutation.mutate({
      ...data,
      youtubeUrl: youtubeUrl || undefined,
    });
  };

  return (
    <Card data-testid="card-post-composer">
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-heading text-base">Share with your class</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What's on your mind? Share a thought, question, or announcement..."
                      className="resize-none min-h-[120px]"
                      {...field}
                      data-testid="input-post-content"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="youtubeUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2 text-sm">
                    <Video className="w-4 h-4" />
                    YouTube Video (Optional)
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://www.youtube.com/watch?v=..."
                      {...field}
                      value={field.value || ""}
                      data-testid="input-youtube-url"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                size="lg"
                disabled={createPostMutation.isPending}
                className="font-heading"
                data-testid="button-submit-post"
              >
                <Send className="w-4 h-4 mr-2" />
                {createPostMutation.isPending ? "Posting..." : "Post"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
