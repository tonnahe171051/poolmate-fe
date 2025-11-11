import { useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { message } from "antd";
import { tournamentService } from "../services";

export const useStep4Preview = (tournamentId, tournamentData) => {
  // Fetch tournament data to get latest totalPlayers count
  const { data: latestTournamentData, isLoading: isLoadingTournament } =
    useQuery({
      queryKey: ["tournament", tournamentId],
      queryFn: () => tournamentService.getTournament(tournamentId),
      enabled: !!tournamentId,
      staleTime: 30000, // Cache for 30 seconds
    });

  // Use latest tournament data from API, fallback to prop
  const currentTournamentData = latestTournamentData || tournamentData;

  // Fetch bracket preview from API
  const {
    data: bracketPreview,
    isLoading: isLoadingPreview,
    error: previewError,
    refetch: refetchPreview,
  } = useQuery({
    queryKey: ["bracket-preview", tournamentId],
    queryFn: () => tournamentService.previewBracket(tournamentId),
    enabled: !!tournamentId,
    staleTime: 0,
    retry: 1,
  });

  // Create bracket mutation
  const createBracketMutation = useMutation({
    mutationFn: () => tournamentService.createBracket(tournamentId),
    onSuccess: () => {
      message.success("Bracket created successfully!");
      refetchPreview();
    },
    onError: (error) => {
      console.error("Error creating bracket:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to create bracket. Please try again.";
      message.error(errorMessage);
    },
  });

  // Format bracket data from API response
  const bracketData = useMemo(() => {
    if (!bracketPreview) return null;

    // Check if this is the actual bracket structure (with rounds)
    const hasActualBracket = bracketPreview.stage1?.rounds !== undefined;

    if (hasActualBracket) {
      // API returned full bracket structure with rounds and matches
      const stage1 = bracketPreview.stage1;
      const totalMatches =
        stage1.rounds?.reduce(
          (sum, round) => sum + (round.matches?.length || 0),
          0
        ) || 0;

      return {
        tournamentName: currentTournamentData?.name || "Tournament",
        totalPlayers: currentTournamentData?.totalPlayers || 0,
        isMultiStage: bracketPreview.isMultiStage || false,
        stage1: {
          bracketType: stage1.type || "SingleElimination",
          bracketSize: stage1.bracketSize,
          totalRounds: stage1.rounds?.length || 0,
          totalMatches: totalMatches,
          byeCount: 0,
          rounds: stage1.rounds || [],
          ordering: stage1.ordering,
        },
        stage2: bracketPreview.stage2
          ? {
              bracketType: bracketPreview.stage2.type,
              bracketSize: bracketPreview.stage2.bracketSize,
              totalRounds: bracketPreview.stage2.rounds?.length || 0,
              totalMatches:
                bracketPreview.stage2.rounds?.reduce(
                  (sum, round) => sum + (round.matches?.length || 0),
                  0
                ) || 0,
              rounds: bracketPreview.stage2.rounds || [],
            }
          : null,
        canGenerate: false,
        validationErrors: [],
        hasRounds: true,
      };
    }

    // Handle preview format (with totalRounds/totalMatches but no rounds yet)
    const isPreviewFormat = bracketPreview.stage1?.totalRounds !== undefined;

    if (isPreviewFormat) {
      return {
        tournamentName: bracketPreview.tournamentName,
        totalPlayers: bracketPreview.totalPlayers,
        isMultiStage: bracketPreview.isMultiStage,
        stage1: bracketPreview.stage1
          ? {
              bracketType: bracketPreview.stage1.bracketType,
              bracketSize: bracketPreview.stage1.bracketSize,
              totalRounds: bracketPreview.stage1.totalRounds,
              totalMatches: bracketPreview.stage1.totalMatches,
              byeCount: bracketPreview.stage1.byeCount,
              players: bracketPreview.stage1.players || [],
            }
          : null,
        stage2: bracketPreview.stage2
          ? {
              bracketType: bracketPreview.stage2.bracketType,
              bracketSize: bracketPreview.stage2.bracketSize,
              totalRounds: bracketPreview.stage2.totalRounds,
              totalMatches: bracketPreview.stage2.totalMatches,
              byeCount: bracketPreview.stage2.byeCount,
              advancingFrom: bracketPreview.stage2.advancingFrom,
            }
          : null,
        canGenerate: bracketPreview.canGenerate,
        validationErrors: bracketPreview.validationErrors || [],
        hasRounds: false,
      };
    } else {
      // Old format - flat structure (fallback)
      return {
        tournamentName: currentTournamentData?.name || "Tournament",
        totalPlayers: currentTournamentData?.totalPlayers || 0,
        isMultiStage: false,
        stage1: {
          bracketType:
            currentTournamentData?.bracketType || "SingleElimination",
          bracketSize: currentTournamentData?.bracketSizeEstimate || 8,
          totalRounds: 0,
          totalMatches: 0,
          byeCount: 0,
          players: [],
        },
        stage2: null,
        canGenerate: (currentTournamentData?.totalPlayers || 0) >= 2,
        validationErrors:
          (currentTournamentData?.totalPlayers || 0) < 2
            ? ["At least 2 players required to generate bracket"]
            : [],
        hasRounds: false,
      };
    }
  }, [bracketPreview, currentTournamentData]);

  // Extract players from Round 1 matches for ViewBracket
  const playersForBracket = useMemo(() => {
    if (!bracketData?.hasRounds || !bracketData?.stage1?.rounds) return [];

    const round1 = bracketData.stage1.rounds.find((r) => r.roundNo === 1);
    if (!round1 || !round1.matches) return [];

    const players = [];
    round1.matches.forEach((match) => {
      if (match.p1Name && match.p1Name !== "TBD") {
        players.push({
          id: `p1-${match.positionInRound}`,
          name: match.p1Name,
        });
      }
      if (match.p2Name && match.p2Name !== "TBD") {
        players.push({
          id: `p2-${match.positionInRound}`,
          name: match.p2Name,
        });
      }
    });

    return players;
  }, [bracketData]);

  // Determine bracket mode for ViewBracket
  const bracketMode = useMemo(() => {
    const type = bracketData?.stage1?.bracketType || "SingleElimination";
    if (type === "DoubleElimination") return "double";
    return "single";
  }, [bracketData]);

  const handleGenerateBracket = () => {
    if (!tournamentId) {
      message.warning("Tournament ID is required to generate bracket.");
      return;
    }

    if (bracketData?.validationErrors?.length > 0) {
      message.warning(
        "Please fix validation errors before generating bracket."
      );
      return;
    }

    createBracketMutation.mutate();
  };

  const handleRefresh = () => {
    refetchPreview();
  };

  return {
    currentTournamentData,
    bracketData,
    playersForBracket,
    bracketMode,
    isLoadingPreview,
    isLoadingTournament,
    previewError,
    isGenerating: createBracketMutation.isPending,
    handleGenerateBracket,
    handleRefresh,
  };
};
