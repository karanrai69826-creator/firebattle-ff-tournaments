import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type UserProfile = {
    username : Text;
    inGameName : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  module UserProfile {
    public func compare(p1 : UserProfile, p2 : UserProfile) : Order.Order {
      switch (Text.compare(p1.username, p2.username)) {
        case (#equal) { Text.compare(p1.inGameName, p2.inGameName) };
        case (order) { order };
      };
    };
  };

  type TournamentStatus = { #upcoming; #ongoing; #completed };

  type Tournament = {
    id : Nat;
    name : Text;
    prizePool : Nat;
    maxTeams : Nat;
    startDate : Time.Time;
    status : TournamentStatus;
  };

  type TournamentData = {
    var id : Nat;
    var name : Text;
    var prizePool : Nat;
    var maxTeams : Nat;
    var startDate : Time.Time;
    var status : TournamentStatus;
  };

  module Tournament {
    public func compare(t1 : Tournament, t2 : Tournament) : Order.Order {
      Text.compare(t1.name, t2.name);
    };
  };

  type Team = {
    id : Nat;
    name : Text;
    players : [Text];
    tournamentId : Nat;
    totalPoints : Nat;
  };

  type TeamData = {
    var id : Nat;
    var name : Text;
    var players : [Text];
    var tournamentId : Nat;
    var totalPoints : Nat;
  };

  module Team {
    public func compare(team1 : Team, team2 : Team) : Order.Order {
      switch (Nat.compare(team2.totalPoints, team1.totalPoints)) {
        case (#equal) { Text.compare(team1.name, team2.name) };
        case (order) { order };
      };
    };
  };

  type MatchResult = {
    tournamentId : Nat;
    teamId : Nat;
    placementPoints : Nat;
    killPoints : Nat;
    totalPoints : Nat;
  };

  type MatchResultData = {
    var tournamentId : Nat;
    var teamId : Nat;
    var placementPoints : Nat;
    var killPoints : Nat;
    var totalPoints : Nat;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let tournaments = Map.empty<Nat, TournamentData>();
  let teams = Map.empty<Nat, TeamData>();
  let matchResults = Map.empty<Nat, MatchResultData>();
  var nextTournamentId = 1;
  var nextTeamId = 1;
  var nextMatchId = 1;

  func tournamentToImmutable(t : TournamentData) : Tournament {
    {
      id = t.id;
      name = t.name;
      prizePool = t.prizePool;
      maxTeams = t.maxTeams;
      startDate = t.startDate;
      status = t.status;
    };
  };

  func teamToImmutable(t : TeamData) : Team {
    {
      id = t.id;
      name = t.name;
      players = t.players;
      tournamentId = t.tournamentId;
      totalPoints = t.totalPoints;
    };
  };

  // Required user profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Deprecated functions
  public shared ({ caller }) func registerProfile(_ : UserProfile) : async () {
    Runtime.trap("This method is no longer supported. Use saveCallerUserProfile instead.");
  };

  public query ({ caller }) func getProfile(_ : Principal) : async UserProfile {
    Runtime.trap("This method is no longer supported. Use getUserProfile instead.");
  };

  // Public query functions - accessible to everyone including guests
  public query func listTournaments() : async [Tournament] {
    tournaments.values().map(tournamentToImmutable).toArray().sort();
  };

  public query func listTeams(tournamentId : Nat) : async [Team] {
    teams.values().filter(func(team) { team.tournamentId == tournamentId }).map(teamToImmutable).toArray();
  };

  public query func getLeaderboard(tournamentId : Nat) : async [Team] {
    teams.values().filter(func(team) { team.tournamentId == tournamentId }).map(teamToImmutable).toArray();
  };

  // Admin-only functions
  public shared ({ caller }) func createTournament(name : Text, prizePool : Nat, maxTeams : Nat, startDate : Time.Time) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create tournaments");
    };

    let tournamentId = nextTournamentId;
    let tournament : TournamentData = {
      var id = tournamentId;
      var name;
      var prizePool;
      var maxTeams;
      var startDate;
      var status = #upcoming;
    };
    tournaments.add(tournamentId, tournament);
    nextTournamentId += 1;
    tournamentId;
  };

  public shared ({ caller }) func submitMatchResult(tournamentId : Nat, teamId : Nat, placementPoints : Nat, killPoints : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can submit match results");
    };
    switch (teams.get(teamId)) {
      case (null) { Runtime.trap("Team not found") };
      case (?team) {
        let matchId = nextMatchId;
        let newTotalPoints = placementPoints + killPoints + team.totalPoints;
        let matchResult : MatchResultData = {
          var tournamentId;
          var teamId;
          var placementPoints;
          var killPoints;
          var totalPoints = newTotalPoints;
        };
        matchResults.add(matchId, matchResult);
        team.totalPoints := newTotalPoints;
        teams.add(teamId, team);
        nextMatchId += 1;
      };
    };
  };

  public shared ({ caller }) func updateTournamentStatus(tournamentId : Nat, status : TournamentStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update tournament status");
    };
    switch (tournaments.get(tournamentId)) {
      case (null) { Runtime.trap("Tournament not found") };
      case (?tournament) {
        tournament.status := status;
        tournaments.add(tournamentId, tournament);
      };
    };
  };

  // User-only functions
  public shared ({ caller }) func registerTeam(tournamentId : Nat, name : Text, players : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register teams");
    };
    let teamId = nextTeamId;
    let team : TeamData = {
      var id = teamId;
      var name;
      var players;
      var tournamentId;
      var totalPoints = 0;
    };
    teams.add(teamId, team);
    nextTeamId += 1;
  };
};
