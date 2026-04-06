import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Loader2, Plus, Shield, Swords, Trophy, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TournamentStatus } from "../backend";
import type { Team, Tournament } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateTournament,
  useIsAdmin,
  useListTeams,
  useListTournaments,
  useSubmitMatchResult,
  useUpdateTournamentStatus,
} from "../hooks/useQueries";

function nextStatus(status: TournamentStatus): TournamentStatus | null {
  if (status === TournamentStatus.upcoming) return TournamentStatus.ongoing;
  if (status === TournamentStatus.ongoing) return TournamentStatus.completed;
  return null;
}

function nextStatusLabel(status: TournamentStatus): string {
  if (status === TournamentStatus.upcoming) return "Start Tournament";
  if (status === TournamentStatus.ongoing) return "Mark Completed";
  return "Completed";
}

function formatDate(startDate: bigint) {
  return new Date(Number(startDate / 1_000_000n)).toLocaleDateString();
}

function TournamentAdminRow({ tournament }: { tournament: Tournament }) {
  const { data: teams, isLoading } = useListTeams(tournament.id);
  const updateStatus = useUpdateTournamentStatus();
  const submitResult = useSubmitMatchResult(tournament.id);
  const [results, setResults] = useState<
    Record<string, { placement: string; kills: string }>
  >({});

  const next = nextStatus(tournament.status);

  async function handleStatusUpdate() {
    if (!next) return;
    try {
      await updateStatus.mutateAsync({
        tournamentId: tournament.id,
        status: next,
      });
      toast.success(`Tournament status updated to ${next}`);
    } catch {
      toast.error("Failed to update tournament status");
    }
  }

  async function handleSubmitResult(team: Team) {
    const r = results[team.id.toString()];
    if (!r || !r.placement || !r.kills) {
      toast.error("Enter both placement and kill points");
      return;
    }
    try {
      await submitResult.mutateAsync({
        teamId: team.id,
        placementPoints: BigInt(Number.parseInt(r.placement, 10)),
        killPoints: BigInt(Number.parseInt(r.kills, 10)),
      });
      toast.success(`Result submitted for ${team.name}`);
      setResults((prev) => ({
        ...prev,
        [team.id.toString()]: { placement: "", kills: "" },
      }));
    } catch {
      toast.error("Failed to submit result");
    }
  }

  return (
    <AccordionItem
      value={tournament.id.toString()}
      className="border border-border rounded-xl bg-surface mb-3 overflow-hidden"
    >
      <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-surface-raised">
        <div className="flex items-center gap-4 w-full text-left">
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold tracking-wide truncate">
              {tournament.name}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formatDate(tournament.startDate)}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded border tracking-widest ${
                tournament.status === TournamentStatus.ongoing
                  ? "text-fire border-fire/30 bg-fire/10"
                  : tournament.status === TournamentStatus.upcoming
                    ? "text-teal border-teal/30 bg-teal/10"
                    : "text-muted-foreground border-border bg-muted/10"
              }`}
            >
              {tournament.status.toUpperCase()}
            </span>
            {next && (
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStatusUpdate();
                }}
                disabled={updateStatus.isPending}
                className="bg-fire/10 text-fire border border-fire/30 hover:bg-fire hover:text-background font-bold text-xs tracking-wide"
                data-ocid="admin.button"
              >
                {updateStatus.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  nextStatusLabel(tournament.status)
                )}
              </Button>
            )}
          </div>
        </div>
      </AccordionTrigger>

      <AccordionContent className="px-5 pb-5">
        <div className="border-t border-border pt-4">
          <h4 className="font-bold text-sm tracking-widest uppercase text-muted-foreground mb-4 flex items-center gap-2">
            <Users className="w-4 h-4" /> Teams &amp; Results
          </h4>

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : !teams || teams.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No teams registered yet.
            </p>
          ) : (
            <div className="space-y-3">
              {teams.map((team, idx) => (
                <div
                  key={team.id.toString()}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg bg-surface-raised border border-border"
                  data-ocid={`admin.item.${idx + 1}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{team.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {team.players.length} players &middot;{" "}
                      {team.totalPoints.toString()} pts
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      placeholder="Placement pts"
                      value={results[team.id.toString()]?.placement ?? ""}
                      onChange={(e) =>
                        setResults((prev) => ({
                          ...prev,
                          [team.id.toString()]: {
                            ...prev[team.id.toString()],
                            placement: e.target.value,
                          },
                        }))
                      }
                      className="w-28 h-8 text-sm bg-surface border-border"
                      data-ocid="admin.input"
                    />
                    <Input
                      type="number"
                      min="0"
                      placeholder="Kill pts"
                      value={results[team.id.toString()]?.kills ?? ""}
                      onChange={(e) =>
                        setResults((prev) => ({
                          ...prev,
                          [team.id.toString()]: {
                            ...prev[team.id.toString()],
                            kills: e.target.value,
                          },
                        }))
                      }
                      className="w-24 h-8 text-sm bg-surface border-border"
                      data-ocid="admin.input"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleSubmitResult(team)}
                      disabled={submitResult.isPending}
                      className="bg-teal/10 text-teal border border-teal/30 hover:bg-teal hover:text-background font-bold text-xs h-8 shrink-0"
                      data-ocid="admin.submit_button"
                    >
                      {submitResult.isPending ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <>
                          <Swords className="w-3 h-3 mr-1" />
                          Submit
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

export default function AdminPage() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: isAdmin, isLoading: loadingAdmin } = useIsAdmin();
  const { data: tournaments, isLoading: loadingTournaments } =
    useListTournaments();
  const createTournament = useCreateTournament();

  const [form, setForm] = useState({
    name: "",
    prizePool: "",
    maxTeams: "",
    startDate: "",
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.prizePool || !form.maxTeams || !form.startDate) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      const startDateMs = new Date(form.startDate).getTime();
      const startDateNs = BigInt(startDateMs) * 1_000_000n;
      const prizePoolCents = BigInt(
        Math.round(Number.parseFloat(form.prizePool) * 100),
      );
      const maxTeams = BigInt(Number.parseInt(form.maxTeams, 10));
      await createTournament.mutateAsync({
        name: form.name,
        prizePool: prizePoolCents,
        maxTeams,
        startDate: startDateNs,
      });
      toast.success("Tournament created successfully!");
      setForm({ name: "", prizePool: "", maxTeams: "", startDate: "" });
    } catch {
      toast.error("Failed to create tournament");
    }
  }

  if (!isAuthenticated) {
    return (
      <div
        className="max-w-3xl mx-auto px-4 py-24 text-center"
        data-ocid="admin.error_state"
      >
        <Shield className="w-16 h-16 mx-auto mb-6 text-muted-foreground opacity-30" />
        <h2 className="font-display font-bold text-2xl mb-2">
          Authentication Required
        </h2>
        <p className="text-muted-foreground">
          Please log in to access the admin dashboard.
        </p>
      </div>
    );
  }

  if (loadingAdmin) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="max-w-3xl mx-auto px-4 py-24 text-center"
        data-ocid="admin.error_state"
      >
        <Shield className="w-16 h-16 mx-auto mb-6 text-destructive opacity-50" />
        <h2 className="font-display font-bold text-2xl mb-2 text-destructive">
          ACCESS DENIED
        </h2>
        <p className="text-muted-foreground">
          You don&apos;t have administrator privileges.
        </p>
      </div>
    );
  }

  return (
    <div
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12"
      data-ocid="admin.panel"
    >
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-fire" />
          <span className="text-xs font-bold tracking-widest uppercase text-fire">
            Admin Dashboard
          </span>
        </div>
        <h1 className="font-display font-bold text-4xl tracking-tight">
          TOURNAMENT <span className="text-fire">CONTROL</span>
        </h1>
      </div>

      {/* Create tournament */}
      <section
        className="rounded-2xl border border-border bg-surface p-8"
        data-ocid="admin.section"
      >
        <h2 className="font-display font-bold text-xl tracking-wide mb-6 flex items-center gap-2">
          <Plus className="w-5 h-5 text-teal" />
          CREATE TOURNAMENT
        </h2>

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-2 gap-5"
        >
          <div className="sm:col-span-2 space-y-1.5">
            <Label className="text-xs font-bold tracking-widest uppercase">
              Tournament Name
            </Label>
            <Input
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g. Phoenix Cup Season 5"
              className="bg-surface-raised border-border"
              data-ocid="admin.input"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold tracking-widest uppercase">
              Prize Pool (USD)
            </Label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={form.prizePool}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, prizePool: e.target.value }))
              }
              placeholder="e.g. 1000.00"
              className="bg-surface-raised border-border"
              data-ocid="admin.input"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold tracking-widest uppercase">
              Max Teams
            </Label>
            <Input
              type="number"
              min="2"
              max="128"
              value={form.maxTeams}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, maxTeams: e.target.value }))
              }
              placeholder="e.g. 16"
              className="bg-surface-raised border-border"
              data-ocid="admin.input"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold tracking-widest uppercase">
              Start Date
            </Label>
            <Input
              type="datetime-local"
              value={form.startDate}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, startDate: e.target.value }))
              }
              className="bg-surface-raised border-border"
              data-ocid="admin.input"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <Button
              type="submit"
              disabled={createTournament.isPending}
              className="bg-fire text-background font-bold tracking-wide px-8 hover:bg-fire/90 shadow-fire"
              data-ocid="admin.submit_button"
            >
              {createTournament.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" /> Create Tournament
                </>
              )}
            </Button>
          </div>
        </form>
      </section>

      {/* Manage tournaments */}
      <section data-ocid="admin.section">
        <h2 className="font-display font-bold text-xl tracking-wide mb-6 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-fire" />
          MANAGE TOURNAMENTS
        </h2>

        {loadingTournaments ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : !tournaments || tournaments.length === 0 ? (
          <div
            className="text-center py-12 border border-border rounded-xl bg-surface text-muted-foreground"
            data-ocid="admin.empty_state"
          >
            <Trophy className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-bold">No tournaments yet</p>
            <p className="text-sm">Create your first tournament above.</p>
          </div>
        ) : (
          <Accordion type="single" collapsible className="space-y-0">
            {tournaments.map((t) => (
              <TournamentAdminRow key={t.id.toString()} tournament={t} />
            ))}
          </Accordion>
        )}
      </section>
    </div>
  );
}
