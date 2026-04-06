import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Tournament {
    id: bigint;
    status: TournamentStatus;
    name: string;
    maxTeams: bigint;
    prizePool: bigint;
    startDate: Time;
}
export interface Team {
    id: bigint;
    name: string;
    players: Array<string>;
    totalPoints: bigint;
    tournamentId: bigint;
}
export type Time = bigint;
export interface UserProfile {
    inGameName: string;
    username: string;
}
export enum TournamentStatus {
    upcoming = "upcoming",
    completed = "completed",
    ongoing = "ongoing"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createTournament(name: string, prizePool: bigint, maxTeams: bigint, startDate: Time): Promise<bigint>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getLeaderboard(tournamentId: bigint): Promise<Array<Team>>;
    getProfile(arg0: Principal): Promise<UserProfile>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listTeams(tournamentId: bigint): Promise<Array<Team>>;
    listTournaments(): Promise<Array<Tournament>>;
    registerProfile(arg0: UserProfile): Promise<void>;
    registerTeam(tournamentId: bigint, name: string, players: Array<string>): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitMatchResult(tournamentId: bigint, teamId: bigint, placementPoints: bigint, killPoints: bigint): Promise<void>;
    updateTournamentStatus(tournamentId: bigint, status: TournamentStatus): Promise<void>;
}
