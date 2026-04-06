import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Team, Tournament, UserProfile } from "../backend";
import type { TournamentStatus } from "../backend";
import { useActor } from "./useActor";

export function useListTournaments() {
  const { actor, isFetching } = useActor();
  return useQuery<Tournament[]>({
    queryKey: ["tournaments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTournaments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListTeams(tournamentId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Team[]>({
    queryKey: ["teams", tournamentId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTeams(tournamentId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLeaderboard(tournamentId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Team[]>({
    queryKey: ["leaderboard", tournamentId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLeaderboard(tournamentId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateTournament() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      name: string;
      prizePool: bigint;
      maxTeams: bigint;
      startDate: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createTournament(
        params.name,
        params.prizePool,
        params.maxTeams,
        params.startDate,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tournaments"] });
    },
  });
}

export function useUpdateTournamentStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      tournamentId: bigint;
      status: TournamentStatus;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateTournamentStatus(params.tournamentId, params.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tournaments"] });
    },
  });
}

export function useRegisterTeam(tournamentId: bigint) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { name: string; players: string[] }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerTeam(tournamentId, params.name, params.players);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["teams", tournamentId.toString()],
      });
    },
  });
}

export function useSubmitMatchResult(tournamentId: bigint) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      teamId: bigint;
      placementPoints: bigint;
      killPoints: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitMatchResult(
        tournamentId,
        params.teamId,
        params.placementPoints,
        params.killPoints,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["leaderboard", tournamentId.toString()],
      });
      queryClient.invalidateQueries({
        queryKey: ["teams", tournamentId.toString()],
      });
    },
  });
}

export function useSaveCallerProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}
