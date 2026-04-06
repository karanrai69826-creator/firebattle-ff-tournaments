# FireBattle - Free Fire Tournament Platform

## Current State
Brand new project. Only a scaffolded empty Motoko backend and no frontend pages exist.

## Requested Changes (Diff)

### Add
- Full Free Fire tournament management platform
- User authentication and role-based access (admin vs player)
- Tournament creation and management (admins)
- Team registration for tournaments (players)
- Tournament bracket system (single-elimination)
- Leaderboard with kills, points, rank per tournament
- Match schedule listing with time, teams, and status
- Prize pool display per tournament
- Homepage with hero, featured tournaments, stats
- Tournament detail pages with brackets and leaderboards

### Modify
- None (new project)

### Remove
- None (new project)

## Implementation Plan

### Backend (Motoko)
- User profiles: principal-linked, username, team name, avatar
- Tournament data: id, name, game mode, prize pool, max teams, start date, status (upcoming/ongoing/completed)
- Team registration: tournament_id, team_name, players list, registered_by
- Match data: tournament_id, round, team_a, team_b, score_a, score_b, status, scheduled_time
- Leaderboard: tournament_id, team rankings by points/kills
- Admin role management: hardcoded first principal as admin or role-based

### Frontend
- Landing page: hero section, featured tournaments grid, stats banner
- Tournaments list page: browse/filter tournaments
- Tournament detail page: bracket tree, leaderboard table, match schedule
- Registration modal: team name, squad members
- Admin dashboard: create tournament, update match results
- Navigation with login/logout (ICP identity)
