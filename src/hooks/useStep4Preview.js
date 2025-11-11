import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import tournamentService from "../services/tournamentService";

export const useStep4Preview = (tournamentId, tournamentData, bracketMode) => {
  const queryClient = useQueryClient();
  const [assignedPlayers, setAssignedPlayers] = useState({});

  // Fetch tournament details
  const { data: currentTournamentData, isLoading: isLoadingTournament } =
    useQuery({
      queryKey: ["tournament", tournamentId],
      queryFn: () => tournamentService.getTournament(tournamentId),
      enabled: !!tournamentId,
      staleTime: 30 * 1000,
    });

  // Fetch bracket preview
  const {
    data: bracketData,
    isLoading: isLoadingPreview,
    error: previewError,
    refetch: refetchPreview,
  } = useQuery({
    queryKey: ["bracketPreview", tournamentId],
    queryFn: () => tournamentService.previewBracket(tournamentId),
    enabled: !!tournamentId,
    retry: false,
    staleTime: 0,
  });

  // Fetch tournament players
  const { data: tournamentPlayers = [] } = useQuery({
    queryKey: ["tournamentPlayers", tournamentId],
    queryFn: () => tournamentService.getTournamentPlayers(tournamentId),
    enabled: !!tournamentId,
  });

  // Generate bracket mutation - FIX: Send proper payload based on mode
  const generateBracketMutation = useMutation({
    mutationFn: async ({ tournamentId, mode }) => {
      console.log("🎯 Creating bracket with mode:", mode);

      const bracketSize = currentTournamentData?.bracketSizeEstimate || 8;
      let payload = null;

      if (mode === "empty") {
        // Empty bracket: Send Manual type with all null assignments
        payload = {
          type: "Manual",
          manualAssignments: Array.from({ length: bracketSize }, (_, i) => ({
            slotPosition: i,
            tpId: null,
          })),
        };
        console.log("📋 Empty bracket payload:", payload);
      } else if (mode === "random") {
        // Random bracket: Let backend handle it - send empty body or minimal config
        // Backend will use its MakeSlots logic with Random ordering
        payload = null; // Backend CreateAsync will use default behavior
        console.log("🎲 Random bracket - letting backend handle");
      }

      console.log("📤 Sending request to create bracket...");
      const response = await tournamentService.createBracket(
        tournamentId,
        payload
      );
      console.log("✅ Bracket created successfully:", response);
      return response;
    },
    onSuccess: () => {
      message.success("Bracket created successfully!");
      refetchPreview();
      queryClient.invalidateQueries(["tournament", tournamentId]);
    },
    onError: (error) => {
      console.error("❌ Generate bracket error:", error);
      console.error("Response data:", error.response?.data);
      console.error("Response status:", error.response?.status);

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.message ||
        "Failed to create bracket";

      message.error(errorMessage);
    },
  });

  const handleGenerateBracket = async (mode = "random") => {
    if (!tournamentId) {
      message.error("Tournament ID is required");
      return;
    }

    if (!currentTournamentData) {
      message.error("Tournament data not loaded");
      return;
    }

    console.log("🚀 Generating bracket with mode:", mode);
    await generateBracketMutation.mutateAsync({ tournamentId, mode });
  };

  const handleRefresh = () => {
    refetchPreview();
    setAssignedPlayers({});
    queryClient.invalidateQueries(["tournament", tournamentId]);
  };

  // Compute bracket mode (single/double)
  const bracketModeComputed = useMemo(() => {
    const bracketType =
      currentTournamentData?.bracketType ||
      bracketData?.stage1?.type ||
      "SingleElimination";

    return bracketType.toLowerCase().includes("double") ? "double" : "single";
  }, [currentTournamentData, bracketData]);

  // Prepare players for bracket visualization
  const playersForBracket = useMemo(() => {
    if (bracketMode === "empty") {
      return Object.values(assignedPlayers).filter(Boolean);
    }

    const stage1Players = bracketData?.stage1?.rounds?.[0]?.matches || [];
    const players = [];

    stage1Players.forEach((match) => {
      if (match.p1Name) {
        players.push({
          id: match.p1TpId || `temp-${players.length}`,
          name: match.p1Name,
          seed: match.p1Seed,
        });
      }
      if (match.p2Name) {
        players.push({
          id: match.p2TpId || `temp-${players.length}`,
          name: match.p2Name,
          seed: match.p2Seed,
        });
      }
    });

    return players;
  }, [bracketData, bracketMode, assignedPlayers]);

  // Available players (not yet assigned)
  const availablePlayers = useMemo(() => {
    if (!tournamentPlayers || bracketMode !== "empty") return [];

    return tournamentPlayers
      .filter((p) => {
        const isAssigned = Object.values(assignedPlayers).some(
          (assigned) => assigned?.id === p.id
        );
        return !isAssigned;
      })
      .map((p) => ({
        id: p.id,
        displayName: p.displayName,
        nickname: p.nickname,
        seed: p.seed,
        skillLevel: p.skillLevel,
        country: p.country,
      }));
  }, [tournamentPlayers, assignedPlayers, bracketMode]);

  // Handle player assignment
  const handleAssignPlayer = (player, matchId, slotIndex) => {
    setAssignedPlayers((prev) => ({
      ...prev,
      [`${matchId}-${slotIndex}`]: player,
    }));
    message.success(`${player.displayName} assigned to match`);
  };

  // Handle player removal
  const handleRemovePlayer = (matchId, slotIndex) => {
    setAssignedPlayers((prev) => {
      const newState = { ...prev };
      delete newState[`${matchId}-${slotIndex}`];
      return newState;
    });
    message.info("Player removed from match");
  };

  return {
    currentTournamentData,
    bracketData,
    playersForBracket,
    bracketMode: bracketModeComputed,
    isLoadingPreview,
    isLoadingTournament,
    previewError,
    isGenerating: generateBracketMutation.isPending,
    handleGenerateBracket,
    handleRefresh,
    availablePlayers,
    assignedPlayers,
    handleAssignPlayer,
    handleRemovePlayer,
  };
};
