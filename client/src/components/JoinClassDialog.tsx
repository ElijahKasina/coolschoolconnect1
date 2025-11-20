import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserPlus } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export function JoinClassDialog() {
  const [open, setOpen] = useState(false);
  const [classCode, setClassCode] = useState("");
  const { toast } = useToast();

  const joinClassMutation = useMutation({
    mutationFn: async (code: string) => {
      return await apiRequest("POST", `/api/classes/${code}/join`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      toast({
        title: "Joined class!",
        description: "You've successfully joined the class.",
      });
      setClassCode("");
      setOpen(false);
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
        description: error.message.includes("404") 
          ? "Class not found. Check the code and try again."
          : "Failed to join class. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleJoin = () => {
    const code = classCode.trim().toUpperCase();
    if (code.length !== 6) {
      toast({
        title: "Invalid code",
        description: "Class codes are 6 characters long.",
        variant: "destructive",
      });
      return;
    }
    joinClassMutation.mutate(code);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" variant="outline" className="font-heading" data-testid="button-join-class">
          <UserPlus className="w-5 h-5 mr-2" />
          Join Class
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" data-testid="dialog-join-class">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">Join a Class</DialogTitle>
          <DialogDescription>
            Enter the 6-character class code your teacher shared with you.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Input
              placeholder="ABC123"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              maxLength={6}
              className="text-center text-2xl font-bold tracking-wider uppercase"
              data-testid="input-class-code"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-testid="button-cancel-join"
            >
              Cancel
            </Button>
            <Button
              onClick={handleJoin}
              disabled={joinClassMutation.isPending || classCode.length !== 6}
              data-testid="button-submit-join"
            >
              {joinClassMutation.isPending ? "Joining..." : "Join Class"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
