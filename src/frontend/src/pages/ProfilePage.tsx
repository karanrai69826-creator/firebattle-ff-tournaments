import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Loader2, Shield, Swords, User } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Team } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCallerProfile,
  useListTeams,
  useListTournaments,
  useSaveCallerProfile,
} from "../hooks/useQueries";

function TeamCard({ team, idx }: { team: Team; idx: number }) {
  return (
    <div
      className="rounded-xl border border-border bg-surface p-5 hover:border-teal/30 transition-colors"
      data-ocid={`profile.item.${idx + 1}`}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-bold tracking-wide">{team.name}</h3>
        <span className="text-xs text-fire font-bold">
          {team.totalPoints.toString()} pts
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {team.players.map((player, pi) => (
          <span
            key={`${team.id}-p-${pi}`}
            className="px-2 py-0.5 rounded bg-teal/10 border border-teal/20 text-teal text-xs font-medium"
          >
            {player}
          </span>
        ))}
      </div>
    </div>
  );
}

function TournamentTeamsSection({
  tournamentId,
  tournamentName,
}: {
  tournamentId: bigint;
  tournamentName: string;
}) {
  const { data: teams, isLoading } = useListTeams(tournamentId);

  if (isLoading) return <Skeleton className="h-20 rounded-xl" />;
  if (!teams || teams.length === 0) return null;

  return (
    <div>
      <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-2">
        {tournamentName}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {teams.map((team, idx) => (
          <TeamCard key={team.id.toString()} team={team} idx={idx} />
        ))}
      </div>
    </div>
  );
}

function AllTeamsForProfile() {
  const { data: tournaments } = useListTournaments();

  if (!tournaments || tournaments.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {tournaments.map((t) => (
        <TournamentTeamsSection
          key={t.id.toString()}
          tournamentId={t.id}
          tournamentName={t.name}
        />
      ))}
    </div>
  );
}

export default function ProfilePage() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: profile, isLoading } = useCallerProfile();
  const saveProfile = useSaveCallerProfile();

  const [username, setUsername] = useState("");
  const [inGameName, setInGameName] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (profile) {
      setUsername(profile.username);
      setInGameName(profile.inGameName);
      setDirty(false);
    }
  }, [profile]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !inGameName.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await saveProfile.mutateAsync({
        username: username.trim(),
        inGameName: inGameName.trim(),
      });
      toast.success("Profile saved!");
      setDirty(false);
    } catch {
      toast.error("Failed to save profile");
    }
  }

  if (!isAuthenticated) {
    return (
      <div
        className="max-w-3xl mx-auto px-4 py-24 text-center"
        data-ocid="profile.error_state"
      >
        <User className="w-16 h-16 mx-auto mb-6 text-muted-foreground opacity-30" />
        <h2 className="font-display font-bold text-2xl mb-2">LOGIN REQUIRED</h2>
        <p className="text-muted-foreground mb-8">
          Please log in to view and edit your profile.
        </p>
        <Button
          onClick={login}
          disabled={isLoggingIn}
          className="bg-fire text-background font-bold tracking-wide px-8 hover:bg-fire/90 shadow-fire"
          data-ocid="profile.primary_button"
        >
          {isLoggingIn ? "Connecting..." : "Login"}
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <User className="w-5 h-5 text-fire" />
          <span className="text-xs font-bold tracking-widest uppercase text-fire">
            Player Profile
          </span>
        </div>
        <h1 className="font-display font-bold text-4xl tracking-tight">
          MY <span className="text-fire">PROFILE</span>
        </h1>
      </div>

      {/* Profile form */}
      <section
        className="rounded-2xl border border-border bg-surface p-8"
        data-ocid="profile.section"
      >
        <h2 className="font-display font-bold text-xl tracking-wide mb-6 flex items-center gap-2">
          <Shield className="w-5 h-5 text-teal" />
          PLAYER INFO
        </h2>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-32" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-widest uppercase">
                  Username
                </Label>
                <Input
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Your display name"
                  className="bg-surface-raised border-border"
                  data-ocid="profile.input"
                  autoComplete="username"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-widest uppercase">
                  In-Game Name
                </Label>
                <Input
                  value={inGameName}
                  onChange={(e) => {
                    setInGameName(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Your Free Fire IGN"
                  className="bg-surface-raised border-border"
                  data-ocid="profile.input"
                  autoComplete="nickname"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                type="submit"
                disabled={saveProfile.isPending || !dirty}
                className="bg-fire text-background font-bold tracking-wide px-8 hover:bg-fire/90 shadow-fire"
                data-ocid="profile.submit_button"
              >
                {saveProfile.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
              {saveProfile.isSuccess && !dirty && (
                <span
                  className="text-sm text-teal font-bold"
                  data-ocid="profile.success_state"
                >
                  &checkmark; Saved
                </span>
              )}
            </div>
          </form>
        )}
      </section>

      {/* Principal */}
      {identity && (
        <section
          className="rounded-2xl border border-border bg-surface p-6"
          data-ocid="profile.section"
        >
          <h2 className="font-display font-bold text-sm tracking-widest uppercase text-muted-foreground mb-3">
            Principal ID
          </h2>
          <p className="font-mono text-xs text-muted-foreground break-all">
            {identity.getPrincipal().toString()}
          </p>
        </section>
      )}

      {/* Teams */}
      <section data-ocid="profile.section">
        <h2 className="font-display font-bold text-xl tracking-wide mb-6 flex items-center gap-2">
          <Swords className="w-5 h-5 text-fire" />
          MY TEAMS
        </h2>
        <AllTeamsForProfile />
      </section>
    </div>
  );
}
