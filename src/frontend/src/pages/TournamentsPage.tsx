import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Calendar, ChevronRight, Flame, Trophy, Users } from "lucide-react";
import { useState } from "react";
import { TournamentStatus } from "../backend";
import type { Tournament } from "../backend";
import { useListTournaments } from "../hooks/useQueries";

type FilterType = "all" | TournamentStatus;

function formatPrize(prizePool: bigint) {
  return `$${(Number(prizePool) / 100).toLocaleString()}`;
}

function formatDate(startDate: bigint) {
  return new Date(Number(startDate / 1_000_000n)).toLocaleDateString("en-US", {
    month: "short",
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
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold border tracking-widest ${cls}`}
    >
      {status === TournamentStatus.ongoing && (
        <span className="w-1.5 h-1.5 rounded-full bg-fire animate-pulse" />
      )}
      {label}
    </span>
  );
}

const SAMPLE_TOURNAMENTS: Tournament[] = [
  {
    id: 1n,
    name: "Phoenix Cup Season 4",
    status: TournamentStatus.ongoing,
    prizePool: 50000n,
    maxTeams: 16n,
    startDate: BigInt(Date.now()) * 1_000_000n,
  },
  {
    id: 2n,
    name: "Booyah Masters Pro",
    status: TournamentStatus.upcoming,
    prizePool: 100000n,
    maxTeams: 32n,
    startDate: BigInt(Date.now() + 7 * 86400000) * 1_000_000n,
  },
  {
    id: 3n,
    name: "Inferno League Finals",
    status: TournamentStatus.completed,
    prizePool: 25000n,
    maxTeams: 12n,
    startDate: BigInt(Date.now() - 14 * 86400000) * 1_000_000n,
  },
  {
    id: 4n,
    name: "Crimson Tide Championship",
    status: TournamentStatus.upcoming,
    prizePool: 75000n,
    maxTeams: 24n,
    startDate: BigInt(Date.now() + 14 * 86400000) * 1_000_000n,
  },
  {
    id: 5n,
    name: "Steel Fury Open",
    status: TournamentStatus.completed,
    prizePool: 30000n,
    maxTeams: 16n,
    startDate: BigInt(Date.now() - 30 * 86400000) * 1_000_000n,
  },
  {
    id: 6n,
    name: "Shadow Realm Invitational",
    status: TournamentStatus.upcoming,
    prizePool: 200000n,
    maxTeams: 8n,
    startDate: BigInt(Date.now() + 21 * 86400000) * 1_000_000n,
  },
];

const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: TournamentStatus.upcoming, label: "Upcoming" },
  { value: TournamentStatus.ongoing, label: "Live" },
  { value: TournamentStatus.completed, label: "Completed" },
];

export default function TournamentsPage() {
  const { data: tournamentsData, isLoading } = useListTournaments();
  const [filter, setFilter] = useState<FilterType>("all");

  const allTournaments =
    tournamentsData && tournamentsData.length > 0
      ? tournamentsData
      : SAMPLE_TOURNAMENTS;

  const filtered =
    filter === "all"
      ? allTournaments
      : allTournaments.filter((t) => t.status === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-3">
          <Flame className="w-5 h-5 text-fire" />
          <span className="text-xs font-bold tracking-widest uppercase text-fire">
            Free Fire Battles
          </span>
        </div>
        <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight mb-2">
          ALL <span className="text-fire">TOURNAMENTS</span>
        </h1>
        <p className="text-muted-foreground">
          Find and join tournaments to prove your squad&apos;s worth.
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-8" data-ocid="tournaments.tab">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            data-ocid="tournaments.tab"
            className={`px-5 py-2 rounded-full text-sm font-bold tracking-wide border transition-colors ${
              filter === f.value
                ? "bg-fire text-background border-fire shadow-fire"
                : "bg-surface border-border text-muted-foreground hover:border-fire/40 hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-60 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-24 text-muted-foreground border border-border rounded-xl bg-surface"
          data-ocid="tournaments.empty_state"
        >
          <Trophy className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="font-bold text-lg">No tournaments found</p>
          <p className="text-sm">Try a different filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t, idx) => (
            <div
              key={t.id.toString()}
              className="rounded-xl border border-border bg-surface p-6 flex flex-col gap-4 hover:border-fire/40 transition-all hover:shadow-card group"
              data-ocid={`tournaments.item.${idx + 1}`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display font-bold text-lg tracking-wide leading-tight group-hover:text-fire transition-colors flex-1 min-w-0 truncate">
                  {t.name}
                </h3>
                <StatusBadge status={t.status} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-fire shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Prize Pool</p>
                    <p className="font-bold text-fire text-sm">
                      {formatPrize(t.prizePool)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-teal shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Max Teams</p>
                    <p className="font-bold text-sm">{t.maxTeams.toString()}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatDate(t.startDate)}</span>
              </div>

              <Link
                to="/tournaments/$id"
                params={{ id: t.id.toString() }}
                className="mt-auto"
              >
                <Button
                  size="sm"
                  className="w-full bg-fire/10 text-fire border border-fire/30 hover:bg-fire hover:text-background font-bold tracking-wide transition-colors"
                  data-ocid={`tournaments.button.${idx + 1}`}
                >
                  View Details <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
