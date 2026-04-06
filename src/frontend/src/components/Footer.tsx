import { Link } from "@tanstack/react-router";
import { Flame, Swords, Trophy, Users } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer className="border-t border-border bg-background mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Flame
                className="w-6 h-6 text-fire"
                fill="oklch(0.65 0.22 30 / 0.3)"
              />
              <span className="font-display font-bold text-xl tracking-wider">
                FIRE<span className="text-fire">BATTLE</span>
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
              The premier Free Fire tournament platform. Compete, conquer, and
              claim your glory. Organized, transparent, and powered by Web3.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-display font-bold text-sm tracking-widest uppercase text-muted-foreground mb-4">
              Platform
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/tournaments"
                  className="text-sm text-muted-foreground hover:text-fire transition-colors"
                >
                  Tournaments
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className="text-sm text-muted-foreground hover:text-fire transition-colors"
                >
                  My Profile
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-sm text-muted-foreground hover:text-fire transition-colors"
                >
                  Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h4 className="font-display font-bold text-sm tracking-widest uppercase text-muted-foreground mb-4">
              Community
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Trophy className="w-4 h-4 text-fire" />
                <span>Competitive Brackets</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4 text-teal" />
                <span>Team Registration</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Swords className="w-4 h-4 text-fire" />
                <span>Live Leaderboards</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {year} FireBattle. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built with &hearts; using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-fire hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
