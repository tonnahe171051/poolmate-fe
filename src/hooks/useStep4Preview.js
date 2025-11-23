import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import tournamentService from "../services/tournamentService";

export const useStep4Preview = (tournamentId, tournamentData) => {
  const queryClient = useQueryClient();
  const [previewMode, setPreviewMode] = useState(null); // null | 'preview' | 'created'
  const [bracketGenerationMode, setBracketGenerationMode] = useState(null); // null | 'empty' | 'random'
  const [manualAssignments, setManualAssignments] = useState([]); // For manual player assignments

  // Fetch tournament details
  const { data: currentTournamentData, isLoading: isLoadingTournament } =
    useQuery({
      queryKey: ["tournament", tournamentId],
      queryFn: () => tournamentService.getTournament(tournamentId),
      enabled: !!tournamentId,
      staleTime: 30 * 1000,
    });

  // Check if bracket already exists
  // UPDATED: Handle 404/400 errors gracefully without showing error messages
  const { data: existingBracket, isLoading: isLoadingExistingBracket } =
    useQuery({
      queryKey: ["bracket", tournamentId],
      queryFn: async () => {
        try {
          return await tournamentService.getBracket(tournamentId);
        } catch (error) {
          // If bracket doesn't exist (404 or 400), return null instead of throwing
          if (
            error.response?.status === 404 ||
            error.response?.status === 400
          ) {
            console.log("ℹ️ Bracket not found for tournament", tournamentId);
            return null;
          }
          // For other errors, throw to trigger error state
          throw error;
        }
      },
      enabled: !!tournamentId,
      retry: false,
      staleTime: 0,
      // Don't show error toast for 404/400
      meta: {
        errorMessage: null,
      },
    });

  // Fetch bracket preview (for preview mode)
  const {
    data: bracketPreview,
    isLoading: isLoadingPreview,
    error: previewError,
    refetch: refetchPreview,
  } = useQuery({
    queryKey: ["bracketPreview", tournamentId],
    queryFn: () => tournamentService.previewBracket(tournamentId),
    enabled: !!tournamentId && !existingBracket && previewMode === "preview",
    retry: false,
    staleTime: 0,
  });

  // Fetch tournament players
  const { data: tournamentPlayers = [] } = useQuery({
    queryKey: ["tournamentPlayers", tournamentId],
    queryFn: () => tournamentService.getTournamentPlayers(tournamentId),
    enabled: !!tournamentId,
  });

  // Create bracket mutation - Only called on Next button
  const createBracketMutation = useMutation({
    mutationFn: async ({ tournamentId, type, manualAssignments }) => {
      console.log("🎯 Creating bracket with type:", type);

      const payload = {
        type: type, // "Automatic" for random, "Manual" for manual assignments
        manualAssignments: type === "Manual" ? manualAssignments : undefined,
      };

      console.log("📤 Sending request to create bracket...", payload);
      const response = await tournamentService.createBracket(
        tournamentId,
        payload
      );
      console.log("✅ Bracket created successfully:", response);
      return response;
    },
    onSuccess: () => {
      message.success("Bracket created successfully!");
      setPreviewMode("created");
      queryClient.invalidateQueries(["bracket", tournamentId]);
      queryClient.invalidateQueries(["tournament", tournamentId]);
    },
    onError: (error) => {
      console.error("❌ Create bracket error:", error);
      console.error("Response data:", error.response?.data);

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.title ||
        "Failed to create bracket";

      message.error(errorMessage);
    },
  });

  // Handle preview bracket with mode selection
  const handlePreviewBracket = (mode) => {
    setBracketGenerationMode(mode);
    setPreviewMode("preview");
    if (mode === "random") {
      refetchPreview();
    }
  };

  // Handle regenerate random bracket
  const handleRegenerateRandom = () => {
    refetchPreview();
    message.info("Regenerating bracket...");
  };

  // Handle manual player assignment
  const handleAssignPlayer = (slotPosition, tpId) => {
    console.log("Assigning player:", { slotPosition, tpId });

    setManualAssignments((prev) => {
      const existing = prev.find((a) => a.slotPosition === slotPosition);

      // Check if player already assigned elsewhere
      const alreadyAssigned = prev.find((a) => a.tpId === tpId);
      if (alreadyAssigned) {
        console.warn(
          "⚠️ Player already assigned at slot",
          alreadyAssigned.slotPosition
        );
        message.warning("Player already assigned to another slot");
        return prev;
      }

      if (existing) {
        // Update existing slot
        console.log("Updating slot", slotPosition);
        return prev.map((a) =>
          a.slotPosition === slotPosition ? { slotPosition, tpId } : a
        );
      }

      // Add new assignment
      console.log("Adding new slot", slotPosition);
      return [...prev, { slotPosition, tpId }];
    });

    message.success("Player assigned successfully");
  };

  // Handle remove player assignment
  const handleRemoveAssignment = (slotPosition) => {
    console.log("Removing assignment at slot", slotPosition);
    setManualAssignments((prev) =>
      prev.filter((a) => a.slotPosition !== slotPosition)
    );
    message.success("Player removed");
  };

  // Handle create bracket (called on Next button)
  const handleCreateBracket = async () => {
    if (!tournamentId) {
      message.error("Tournament ID is required");
      return false;
    }

    if (!currentTournamentData) {
      message.error("Tournament data not loaded");
      return false;
    }

    try {
      // If user previewed a random bracket, convert that preview into
      // manual assignments and send them to the create endpoint so the
      // created bracket exactly matches the preview (avoid re-shuffling).
      let type;
      let assignmentsToSend;

      if (bracketGenerationMode === "empty") {
        type = "Manual";
        assignmentsToSend = manualAssignments;
      } else if (bracketGenerationMode === "random" && bracketPreview) {
        // Build a slot list from the preview's first round matches
        const stage1 = bracketPreview.stage1;
        const firstRound = stage1?.rounds?.[0];
        const bracketSize =
          stage1?.bracketSize ?? (firstRound?.matches?.length || 0) * 2;

        const slots = new Array(bracketSize).fill(null);

        if (firstRound && Array.isArray(firstRound.matches)) {
          firstRound.matches.forEach((m, matchIdx) => {
            const base = matchIdx * 2;
            slots[base] = { name: m.p1Name, seed: m.p1Seed };
            slots[base + 1] = { name: m.p2Name, seed: m.p2Seed };
          });
        }

        // Map preview names/seeds back to tournament player IDs when possible
        const mapNameToTpId = (name, seed) => {
          if (!name) return null;
          const found = (tournamentPlayers || []).find((tp) => {
            if (!tp) return false;
            // Match by displayName first, then by seed if provided
            if (tp.displayName === name) return true;
            if (seed && tp.seed === seed) return true;
            return false;
          });
          return found ? found.id : null;
        };

        const manual = slots.map((s, idx) => ({
          SlotPosition: idx,
          TpId: s ? mapNameToTpId(s.name, s.seed) : null,
        }));

        type = "Manual";
        assignmentsToSend = manual;
      } else {
        type = "Automatic";
        assignmentsToSend = undefined;
      }

      await createBracketMutation.mutateAsync({
        tournamentId,
        type,
        manualAssignments: type === "Manual" ? assignmentsToSend : undefined,
      });
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleRefresh = () => {
    setPreviewMode(null);
    setBracketGenerationMode(null);
    setManualAssignments([]);
    refetchPreview();
    queryClient.invalidateQueries(["bracket", tournamentId]);
    queryClient.invalidateQueries(["tournament", tournamentId]);
  };

  // Check if bracket already exists
  // UPDATED: Check for null instead of just checking existence
  const hasBracket = useMemo(() => {
    return (
      existingBracket &&
      existingBracket !== null &&
      existingBracket.stages &&
      existingBracket.stages.length > 0
    );
  }, [existingBracket]);

  // Compute bracket mode (single/double)
  const bracketModeComputed = useMemo(() => {
    const bracketType =
      currentTournamentData?.bracketType ||
      bracketPreview?.stage1?.type ||
      existingBracket?.stages?.[0]?.type ||
      "SingleElimination";

    return bracketType.toLowerCase().includes("double") ? "double" : "single";
  }, [currentTournamentData, bracketPreview, existingBracket]);

  // Prepare players for bracket visualization from preview
  const playersForBracket = useMemo(() => {
    if (bracketGenerationMode === "empty") {
      // Return empty slots for manual mode
      return [];
    }

    if (!bracketPreview?.stage1?.rounds?.[0]?.matches) return [];

    const players = [];
    bracketPreview.stage1.rounds[0].matches.forEach((match) => {
      if (match.p1Name && match.p1Name !== "TBD") {
        players.push({
          id: `p1-${match.positionInRound}`,
          name: match.p1Name,
          seed: match.p1Seed,
          country: match.p1Country,
        });
      }
      if (match.p2Name && match.p2Name !== "TBD") {
        players.push({
          id: `p2-${match.positionInRound}`,
          name: match.p2Name,
          seed: match.p2Seed,
          country: match.p2Country,
        });
      }
    });

    return players;
  }, [bracketPreview, bracketGenerationMode]);

  // Transform preview data to bracket data format
  const bracketDataFromPreview = useMemo(() => {
    if (!bracketPreview) return null;

    return {
      tournamentId: bracketPreview.tournamentId,
      isMultiStage: bracketPreview.isMultiStage,
      hasRounds: bracketPreview.stage1?.rounds?.length > 0,
      canGenerate: true,
      validationErrors: [],
      stage1: {
        type: bracketPreview.stage1?.type,
        ordering: bracketPreview.stage1?.ordering,
        bracketSize: bracketPreview.stage1?.bracketSize,
        totalRounds: bracketPreview.stage1?.rounds?.length || 0,
        totalMatches:
          bracketPreview.stage1?.rounds?.reduce(
            (sum, round) => sum + round.matches.length,
            0
          ) || 0,
        rounds: bracketPreview.stage1?.rounds,
      },
      stage2: bracketPreview.stage2
        ? {
            type: bracketPreview.stage2?.type,
            ordering: bracketPreview.stage2?.ordering,
            bracketSize: bracketPreview.stage2?.bracketSize,
            totalRounds: bracketPreview.stage2?.rounds?.length || 0,
            totalMatches:
              bracketPreview.stage2?.rounds?.reduce(
                (sum, round) => sum + round.matches.length,
                0
              ) || 0,
          }
        : null,
    };
  }, [bracketPreview]);

  return {
    currentTournamentData,
    bracketData: bracketDataFromPreview,
    existingBracket,
    hasBracket,
    playersForBracket,
    bracketMode: bracketModeComputed,
    isLoadingPreview,
    isLoadingTournament,
    isLoadingExistingBracket,
    previewError,
    isCreating: createBracketMutation.isPending,
    previewMode,
    bracketGenerationMode,
    manualAssignments,
    handlePreviewBracket,
    handleRegenerateRandom,
    handleAssignPlayer,
    handleRemoveAssignment,
    handleCreateBracket,
    handleRefresh,
    tournamentPlayers,
  };
};
