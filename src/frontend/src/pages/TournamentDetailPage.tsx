import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Calendar,
  Loader2,
  Medal,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TournamentStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useLeaderboard,
  useListTeams,
  useListTournaments,
  useRegisterTeam,
} from "../hooks/useQueries";

function formatPrize(prizePool: bigint) {
  return `$${(Number(prizePool) / 100).toLocaleString()}`;
}

function formatDate(startDate: bigint) {
  return new Date(Number(startDate / 1_000_000n)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: TournamentStatus }) {
  const cfg = {
    [TournamentStatus.upcoming]: {
      label: "UPCOMING",
      cls: "bg-teal/20 text-teal border-teal/30",
    },
    [TournamentStatus.ongoing]: {
      label: "LIVE",
      cls: "bg-fire/20 text-fire border-fire/30",
    },
    [TournamentStatus.completed]: {
      label: "COMPLETED",
      cls: "bg-muted/20 text-muted-foreground border-border",
    },
  };
  const { label, cls } = cfg[status] ?? cfg[TournamentStatus.upcoming];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-sm font-bold border tracking-widest ${cls}`}
    >
      {status === TournamentStatus.ongoing && (
        <span className="w-2 h-2 rounded-full bg-fire animate-pulse" />
      )}
      {label}
    </span>
  );
}

function RegisterTeamModal({ tournamentId }: { tournamentId: bigint }) {
  const { identity, login } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const registerTeam = useRegisterTeam(tournamentId);
  const [open, setOpen] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [players, setPlayers] = useState(["", "", "", ""]);

  const PLAYER_SLOTS = [1, 2, 3, 4] as const;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!teamName.trim()) {
      toast.error("Please enter a team name");
      return;
    }
    const filledPlayers = players.filter((p) => p.trim());
    if (filledPlayers.length < 2) {
      toast.error("Please enter at least 2 player names");
      return;
    }
    try {
      await registerTeam.mutateAsync({
        name: teamName.trim(),
        players: filledPlayers,
      });
      toast.success("Team registered successfully!");
      setOpen(false);
      setTeamName("");
      setPlayers(["", "", "", ""]);
    } catch {
      toast.error("Failed to register team. You may already be registered.");
    }
  }

  if (!isAuthenticated) {
    return (
      <Button
        onClick={login}
        className="bg-fire text-background font-bold tracking-wide hover:bg-fire/90 shadow-fire"
        data-ocid="tournament.primary_button"
      >
        <Swords className="w-4 h-4 mr-2" />
        Login to Register Team
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="bg-fire text-background font-bold tracking-wide hover:bg-fire/90 shadow-fire"
          data-ocid="tournament.open_modal_button"
        >
          <Swords className="w-4 h-4 mr-2" />
          Register Team
        </Button>
      </DialogTrigger>
      <DialogContent
        className="bg-surface border-border text-foreground sm:max-w-md"
        data-ocid="tournament.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl tracking-wide">
            REGISTER YOUR TEAM
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Enter your team name and player in-game names.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold tracking-widest uppercase">
              Team Name
            </Label>
            <Input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Phoenix Squad"
              className="bg-surface-raised border-border"
              data-ocid="tournament.input"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold tracking-widest uppercase">
              Players
            </Label>
            {PLAYER_SLOTS.map((slot) => (
              <Input
                key={`slot-${slot}`}
                value={players[slot - 1]}
                onChange={(e) => {
                  const next = [...players];
                  next[slot - 1] = e.target.value;
                  setPlayers(next);
                }}
                placeholder={`Player ${slot} in-game name`}
                className="bg-surface-raised border-border"
                data-ocid="tournament.input"
              />
            ))}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              className="border border-border"
              data-ocid="tournament.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={registerTeam.isPending}
              className="bg-fire text-background font-bold tracking-wide hover:bg-fire/90"
              data-ocid="tournament.submit_button"
            >
              {registerTeam.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                  Registering...
                </>
              ) : (
                "Register"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function TournamentDetailPage() {
  const { id } = useParams({ from: "/tournaments/$id" });
  const tournamentId = BigInt(id);

  const { data: allTournaments, isLoading: loadingTournaments } =
    useListTournaments();
  const { data: teams, isLoading: loadingTeams } = useListTeams(tournamentId);
  const { data: leaderboard, isLoading: loadingLeaderboard } =
    useLeaderboard(tournamentId);

  const tournament = allTournaments?.find((t) => t.id === tournamentId);

  if (loadingTournaments) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-60 w-full rounded-xl" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div
        className="max-w-5xl mx-auto px-4 py-24 text-center"
        data-ocid="tournament.error_state"
      >
        <Trophy className="w-16 h-16 mx-auto mb-6 text-muted-foreground opacity-30" />
        <h2 className="font-display font-bold text-2xl mb-2">
          Tournament Not Found
        </h2>
        <p className="text-muted-foreground mb-8">
          This tournament doesn&apos;t exist or has been removed.
        </p>
        <Link to="/tournaments">
          <Button className="bg-fire text-background font-bold">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Tournaments
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      {/* Back */}
      <Link
        to="/tournaments"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-fire transition-colors"
        data-ocid="tournament.link"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Tournaments
      </Link>

      {/* Hero card */}
      <div
        className="rounded-2xl border border-border p-8"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.65 0.22 30 / 0.12) 0%, oklch(0.15 0.022 240) 60%)",
        }}
        data-ocid="tournament.card"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <StatusBadge status={tournament.status} />
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
              {tournament.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-fire" />
                <span className="font-bold text-fire text-lg">
                  {formatPrize(tournament.prizePool)}
                </span>
                <span className="text-muted-foreground">Prize Pool</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>Max {tournament.maxTeams.toString()} Teams</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(tournament.startDate)}</span>
              </div>
            </div>
          </div>

          {tournament.status !== TournamentStatus.completed && (
            <div className="shrink-0">
              <RegisterTeamModal tournamentId={tournamentId} />
            </div>
          )}
        </div>
      </div>

      {/* Teams */}
      <section data-ocid="tournament.section">
        <h2 className="font-display font-bold text-2xl tracking-tight mb-6 flex items-center gap-2">
          <Users className="w-6 h-6 text-teal" />
          REGISTERED TEAMS
          {teams && (
            <span className="text-base font-normal text-muted-foreground">
              ({teams.length})
            </span>
          )}
        </h2>

        {loadingTeams ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : !teams || teams.length === 0 ? (
          <div
            className="text-center py-12 border border-border rounded-xl bg-surface text-muted-foreground"
            data-ocid="tournament.empty_state"
          >
            <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-bold">No teams registered yet</p>
            <p className="text-sm">Be the first to register your squad!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {teams.map((team, idx) => (
              <div
                key={team.id.toString()}
                className="rounded-xl border border-border bg-surface p-5 hover:border-teal/30 transition-colors"
                data-ocid={`tournament.item.${idx + 1}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-bold tracking-wide">
                    {team.name}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {team.players.length} players
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {team.players.map((player, pi) => (
                    <span
                      key={`${team.id}-player-${pi}`}
                      className="px-2 py-0.5 rounded bg-teal/10 border border-teal/20 text-teal text-xs font-medium"
                    >
                      {player}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Leaderboard */}
      <section data-ocid="tournament.section">
        <h2 className="font-display font-bold text-2xl tracking-tight mb-6 flex items-center gap-2">
          <Medal className="w-6 h-6 text-fire" />
          LEADERBOARD
        </h2>

        {loadingLeaderboard ? (
          <Skeleton className="h-48 w-full rounded-xl" />
        ) : !leaderboard || leaderboard.length === 0 ? (
          <div
            className="text-center py-12 border border-border rounded-xl bg-surface text-muted-foreground"
            data-ocid="tournament.empty_state"
          >
            <Medal className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-bold">No results yet</p>
            <p className="text-sm">
              Leaderboard will appear once matches are played.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-border bg-surface hover:bg-surface">
                  <TableHead className="w-16 text-xs font-bold tracking-widest uppercase text-muted-foreground">
                    Rank
                  </TableHead>
                  <TableHead className="text-xs font-bold tracking-widest uppercase text-muted-foreground">
                    Team
                  </TableHead>
                  <TableHead className="text-right text-xs font-bold tracking-widest uppercase text-muted-foreground">
                    Points
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...leaderboard]
                  .sort((a, b) => Number(b.totalPoints) - Number(a.totalPoints))
                  .map((team, idx) => (
                    <TableRow
                      key={team.id.toString()}
                      className="border-border hover:bg-surface-raised"
                      data-ocid={`tournament.row.${idx + 1}`}
                    >
                      <TableCell className="font-bold">
                        {idx === 0 && (
                          <span className="text-yellow-400">🥇</span>
                        )}
                        {idx === 1 && <span className="text-gray-300">🥈</span>}
                        {idx === 2 && (
                          <span className="text-orange-400">🥉</span>
                        )}
                        {idx > 2 && (
                          <span className="text-muted-foreground">
                            #{idx + 1}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="font-display font-bold tracking-wide">
                        {team.name}
                      </TableCell>
                      <TableCell className="text-right font-bold text-fire">
                        {team.totalPoints.toString()} pts
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
