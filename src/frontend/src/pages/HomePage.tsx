import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Flame, Swords, Trophy, Users, Zap } from "lucide-react";
import { TournamentStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useListTournaments } from "../hooks/useQueries";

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
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border tracking-widest ${cls}`}
    >
      {status === TournamentStatus.ongoing && (
        <span className="w-1.5 h-1.5 rounded-full bg-fire mr-1.5 animate-pulse" />
      )}
      {label}
    </span>
  );
}

const SAMPLE_TOURNAMENTS = [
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
];

export default function HomePage() {
  const { data: tournamentsData, isLoading } = useListTournaments();
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const tournaments =
    tournamentsData && tournamentsData.length > 0
      ? tournamentsData.slice(0, 3)
      : SAMPLE_TOURNAMENTS;

  const totalTournaments = tournamentsData?.length ?? 24;
  const totalPrize = tournamentsData
    ? tournamentsData.reduce((acc, t) => acc + Number(t.prizePool), 0) / 100
    : 175000;

  const gradients = [
    "from-fire/20 via-surface to-surface",
    "from-teal/20 via-surface to-surface",
    "from-purple-500/20 via-surface to-surface",
  ];

  return (
    <div>
      {/* Hero */}
      <section
        className="relative min-h-[85vh] flex items-center justify-center overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.65 0.22 30 / 0.15) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 60%, oklch(0.75 0.14 195 / 0.1) 0%, transparent 50%), oklch(0.12 0.018 240)",
        }}
        data-ocid="home.section"
      >
        {/* Decorative grid */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.65 0.22 30 / 0.3) 1px, transparent 1px), linear-gradient(90deg, oklch(0.65 0.22 30 / 0.3) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-fire/10 border border-fire/30 rounded-full px-4 py-1.5 mb-8">
            <Flame className="w-4 h-4 text-fire" />
            <span className="text-sm font-bold text-fire tracking-widest uppercase">
              Free Fire Tournaments
            </span>
          </div>

          <h1 className="font-display font-bold text-6xl sm:text-7xl md:text-8xl tracking-tight leading-none mb-6">
            <span className="text-foreground">FIRE</span>
            <span
              className="text-fire"
              style={{ textShadow: "0 0 40px oklch(0.65 0.22 30 / 0.5)" }}
            >
              BATTLE
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Compete in elite Free Fire tournaments. Register your squad, climb
            the leaderboard, and claim your share of the prize pool.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/tournaments">
              <Button
                size="lg"
                className="bg-fire text-background font-bold tracking-wide px-8 hover:bg-fire/90 shadow-fire text-base"
                data-ocid="home.primary_button"
              >
                <Trophy className="w-5 h-5 mr-2" />
                Browse Tournaments
              </Button>
            </Link>
            {isAuthenticated ? (
              <Link to="/tournaments">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-teal/50 text-teal hover:bg-teal/10 font-bold tracking-wide px-8 text-base"
                  data-ocid="home.secondary_button"
                >
                  <Swords className="w-5 h-5 mr-2" />
                  Register Team
                </Button>
              </Link>
            ) : (
              <Button
                size="lg"
                variant="outline"
                onClick={login}
                disabled={isLoggingIn}
                className="border-teal/50 text-teal hover:bg-teal/10 font-bold tracking-wide px-8 text-base"
                data-ocid="home.secondary_button"
              >
                <Swords className="w-5 h-5 mr-2" />
                {isLoggingIn ? "Connecting..." : "Register Team"}
              </Button>
            )}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Stats row */}
      <section
        className="border-y border-border bg-surface py-8"
        data-ocid="home.section"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-3 divide-x divide-border">
          <div className="text-center px-6">
            <p className="font-display font-bold text-3xl sm:text-4xl text-fire">
              {totalTournaments}+
            </p>
            <p className="text-xs tracking-widest uppercase text-muted-foreground mt-1">
              Tournaments
            </p>
          </div>
          <div className="text-center px-6">
            <p className="font-display font-bold text-3xl sm:text-4xl text-teal">
              5,000+
            </p>
            <p className="text-xs tracking-widest uppercase text-muted-foreground mt-1">
              Active Players
            </p>
          </div>
          <div className="text-center px-6">
            <p className="font-display font-bold text-3xl sm:text-4xl text-fire">
              ${(totalPrize / 1000).toFixed(0)}K+
            </p>
            <p className="text-xs tracking-widest uppercase text-muted-foreground mt-1">
              Prize Distributed
            </p>
          </div>
        </div>
      </section>

      {/* Featured Tournaments */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
        data-ocid="home.section"
      >
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="font-display font-bold text-3xl tracking-tight">
              FEATURED <span className="text-fire">TOURNAMENTS</span>
            </h2>
            <p className="text-muted-foreground mt-1">
              Compete in the hottest battles
            </p>
          </div>
          <Link to="/tournaments">
            <Button
              variant="ghost"
              className="text-fire hover:text-fire/80 font-bold tracking-wide"
              data-ocid="home.link"
            >
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-56 rounded-xl bg-surface animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tournaments.map((t, idx) => (
              <div
                key={t.id.toString()}
                className={`relative rounded-xl border border-border bg-gradient-to-br ${gradients[idx % 3]} p-6 flex flex-col gap-4 shadow-card hover:border-fire/30 transition-colors group`}
                data-ocid={`home.item.${idx + 1}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-lg tracking-wide truncate group-hover:text-fire transition-colors">
                      {t.name}
                    </h3>
                    <div className="mt-1">
                      <StatusBadge status={t.status} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-fire" />
                    <span className="font-bold text-fire">
                      {formatPrize(t.prizePool)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>{t.maxTeams.toString()} Teams max</span>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  {formatDate(t.startDate)}
                </div>

                <Link
                  to="/tournaments/$id"
                  params={{ id: t.id.toString() }}
                  className="mt-auto"
                >
                  <Button
                    size="sm"
                    className="w-full bg-fire/10 text-fire border border-fire/30 hover:bg-fire hover:text-background font-bold tracking-wide transition-colors"
                    data-ocid={`home.button.${idx + 1}`}
                  >
                    View Details
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section
        className="relative py-20 overflow-hidden border-t border-border"
        style={{
          background:
            "radial-gradient(ellipse 70% 80% at 50% 50%, oklch(0.65 0.22 30 / 0.08) 0%, transparent 70%), oklch(0.13 0.02 240)",
        }}
        data-ocid="home.section"
      >
        <div className="max-w-3xl mx-auto px-4 text-center">
          <Zap className="w-10 h-10 text-fire mx-auto mb-4" />
          <h2 className="font-display font-bold text-4xl tracking-tight mb-4">
            READY TO <span className="text-fire">DOMINATE?</span>
          </h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of Free Fire players competing for glory and prize
            pools. Create your profile and register your squad today.
          </p>
          <Link to="/tournaments">
            <Button
              size="lg"
              className="bg-fire text-background font-bold tracking-wide px-10 hover:bg-fire/90 shadow-fire"
              data-ocid="home.primary_button"
            >
              Enter the Battle
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
