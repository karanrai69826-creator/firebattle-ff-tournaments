import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Flame, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ProfileSetupModal({ open, onClose }: Props) {
  const { actor } = useActor();
  const [username, setUsername] = useState("");
  const [inGameName, setInGameName] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!actor) return;
    if (!username.trim() || !inGameName.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsPending(true);
    try {
      await actor.saveCallerUserProfile({
        username: username.trim(),
        inGameName: inGameName.trim(),
      });
      toast.success("Profile created! Welcome to FireBattle.");
      onClose();
    } catch {
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="bg-surface border-border text-foreground sm:max-w-md"
        data-ocid="profile_setup.dialog"
      >
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <Flame
              className="w-6 h-6 text-fire"
              fill="oklch(0.65 0.22 30 / 0.3)"
            />
            <DialogTitle className="font-display text-xl tracking-wide">
              SET UP YOUR PROFILE
            </DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground">
            Create your player profile to register teams and track your
            tournament history.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="username"
              className="text-sm font-medium tracking-wide"
            >
              USERNAME
            </Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="bg-surface-raised border-border text-foreground placeholder:text-muted-foreground"
              data-ocid="profile_setup.input"
              autoComplete="username"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="inGameName"
              className="text-sm font-medium tracking-wide"
            >
              IN-GAME NAME
            </Label>
            <Input
              id="inGameName"
              value={inGameName}
              onChange={(e) => setInGameName(e.target.value)}
              placeholder="Your Free Fire in-game name"
              className="bg-surface-raised border-border text-foreground placeholder:text-muted-foreground"
              data-ocid="profile_setup.input"
              autoComplete="nickname"
              required
            />
          </div>

          <DialogFooter className="mt-6 gap-2">
            <Button
              type="submit"
              disabled={isPending || !actor}
              className="flex-1 bg-fire text-background font-bold tracking-wide hover:bg-fire/90 shadow-fire"
              data-ocid="profile_setup.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                </>
              ) : (
                "CREATE PROFILE"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
