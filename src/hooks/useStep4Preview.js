import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import tournamentService from "../services/tournamentService";

export const useStep4Preview = (tournamentId, tournamentData) => {
  const queryClient = useQueryClient();
  const [previewMode, setPreviewMode] = useState(null); // null | 'preview' | 'created'
  const [bracketGenerationMode, setBracketGenerationMode] = useState(null); // null | 'auto' (was 'random') | 'empty'
  const [manualAssignments, setManualAssignments] = useState([]); // For manual player assignments
  const [manualAssignmentsEdited, setManualAssignmentsEdited] = useState(false); // Track if user manually edited assignments
  const [manualClearMode, setManualClearMode] = useState(false); // Track if user clicked Clear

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
    enabled:
      !!tournamentId &&
      !existingBracket &&
      previewMode === "preview" &&
      bracketGenerationMode !== "empty", // Don't fetch in empty mode
    retry: false,
    staleTime: 0,
  });

  // Fetch tournament players
  const { data: tournamentPlayers = [] } = useQuery({
    queryKey: ["tournamentPlayers", tournamentId],
    queryFn: () => tournamentService.getTournamentPlayers(tournamentId),
    enabled: !!tournamentId,
  });

  // Auto-convert preview to manual assignments when preview loads
  // Skip if in empty mode (manual clear)
  useEffect(() => {
    if (
      !bracketPreview ||
      manualAssignments.length > 0 ||
      bracketGenerationMode === "empty"
    )
      return;

    const stage1 = bracketPreview.stage1;
    // UPDATED: Use new API structure with brackets array
    const firstRound = stage1?.brackets?.[0]?.rounds?.[0];
    if (!firstRound?.matches) return;

    const bracketSize =
      stage1?.bracketSize ?? (firstRound.matches.length || 0) * 2;
    const slots = new Array(bracketSize).fill(null);

    firstRound.matches.forEach((m, matchIdx) => {
      const base = matchIdx * 2;
      // CRITICAL: Use tpId directly from backend to handle duplicate names
      // Backend already provides tpId in player1/player2 objects
      const p1TpId = m.player1?.tpId;
      const p2TpId = m.player2?.tpId;

      console.log(
        `🔑 Match ${matchIdx}: P1 tpId=${p1TpId} (${m.player1?.name}), P2 tpId=${p2TpId} (${m.player2?.name})`
      );

      slots[base] = p1TpId;
      slots[base + 1] = p2TpId;
    });

    // Map slots directly to assignments without name matching
    const assignments = slots.map((tpId, idx) => ({
      slotPosition: idx,
      tpId: tpId || null,
    }));

    console.log("✅ Auto-convert complete:", {
      totalAssignments: assignments.length,
      assignedCount: assignments.filter((a) => a.tpId).length,
    });

    // Auto-converted from preview; do not mark as user-edited
    setManualAssignments(assignments);
    setManualAssignmentsEdited(false);
  }, [
    bracketPreview,
    tournamentPlayers,
    manualAssignments.length,
    bracketGenerationMode,
  ]);

  // Create bracket mutation - Only called on Next button
  const createBracketMutation = useMutation({
    mutationFn: async ({ tournamentId, type, manualAssignments }) => {
      const payload = {
        type: type, // "Automatic" for random, "Manual" for manual assignments
        manualAssignments: type === "Manual" ? manualAssignments : undefined,
      };

      const response = await tournamentService.createBracket(
        tournamentId,
        payload
      );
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
    setManualClearMode(false); // Exit manual clear mode
    setBracketGenerationMode(mode);
    setPreviewMode("preview");
    if (mode === "auto" || mode === "random") {
      refetchPreview();
    }
  };

  // Handle regenerate random bracket
  const handleRegenerateRandom = () => {
    setManualClearMode(false); // Exit manual clear mode
    // Clear existing assignments so new preview can be auto-converted
    setManualAssignments([]);
    // reset edited flag since this is an automatic regeneration
    setManualAssignmentsEdited(false);
    refetchPreview();
    message.info("Regenerating bracket...");
  };

  // Handle manual player assignment
  const handleAssignPlayer = (slotPosition, tpId) => {
    console.log(`🎯 Assign Player: slot=${slotPosition}, tpId=${tpId}`);

    // Prevent assigning a player already assigned elsewhere (use current state)
    const alreadyAssigned = manualAssignments.find((a) => a.tpId === tpId);
    if (alreadyAssigned) {
      message.warning("Player already assigned to another slot");
      return;
    }

    // If in empty mode and assigning first player, switch to manual mode
    if (bracketGenerationMode === "empty") {
      setBracketGenerationMode("manual");
    }

    setManualAssignments((prev) => {
      const existing = prev.find((a) => a.slotPosition === slotPosition);

      if (existing) {
        // Update existing slot
        setManualAssignmentsEdited(true);
        return prev.map((a) =>
          a.slotPosition === slotPosition ? { slotPosition, tpId } : a
        );
      }

      // Add new assignment
      setManualAssignmentsEdited(true);
      return [...prev, { slotPosition, tpId }];
    });

    message.success("Player assigned successfully");
  };

  // Handle remove player assignment
  const handleRemoveAssignment = (slotPosition) => {
    setManualAssignments((prev) => {
      const updated = prev.map((a) =>
        a.slotPosition === slotPosition ? { ...a, tpId: null } : a
      );

      // If all assignments are now null, switch back to empty mode
      const hasAnyAssignments = updated.some(
        (a) => a.tpId !== null && a.tpId !== undefined
      );
      if (!hasAnyAssignments && bracketGenerationMode === "manual") {
        setBracketGenerationMode("empty");
      }

      return updated;
    });
    setManualAssignmentsEdited(true);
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
      // Always send Manual type with current manualAssignments
      // (which were auto-populated from preview and optionally modified by user)
      const assignmentsToSend = manualAssignments.map((a) => ({
        SlotPosition: a.slotPosition,
        TpId: a.tpId,
      }));

      await createBracketMutation.mutateAsync({
        tournamentId,
        type: "Manual",
        manualAssignments: assignmentsToSend,
      });
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleRefresh = () => {
    // Set to manual clear mode - show empty bracket
    setManualClearMode(true);
    setPreviewMode("preview");
    setBracketGenerationMode("empty");
    setManualAssignments([]);
    // Invalidate queries so next load will be fresh
    queryClient.invalidateQueries(["bracketPreview", tournamentId]); // Clear cached preview
    queryClient.invalidateQueries(["bracket", tournamentId]);
    queryClient.invalidateQueries(["tournament", tournamentId]);
  };

  // Clear existing bracket
  const clearBracketMutation = useMutation({
    mutationFn: async (tournamentId) => {
      return await tournamentService.resetBracket(tournamentId);
    },
    onSuccess: () => {
      message.success("Bracket cleared successfully!");
      setPreviewMode(null);
      setBracketGenerationMode(null);
      setManualAssignments([]);
      setManualClearMode(false);
      queryClient.invalidateQueries(["bracket", tournamentId]);
      queryClient.invalidateQueries(["tournament", tournamentId]);
      queryClient.invalidateQueries(["bracketPreview", tournamentId]);
    },
    onError: (error) => {
      console.error("Clear bracket error:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to clear bracket";
      message.error(errorMessage);
    },
  });

  const handleClearExistingBracket = async () => {
    if (!tournamentId) {
      message.error("Tournament ID is required");
      return false;
    }

    try {
      await clearBracketMutation.mutateAsync(tournamentId);
      return true;
    } catch (error) {
      return false;
    }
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

  // Auto-initialize preview on mount (after hasBracket is defined)
  // Skip if user manually cleared (manual clear mode)
  useEffect(() => {
    if (
      tournamentId &&
      currentTournamentData &&
      !hasBracket &&
      !previewMode &&
      !manualClearMode
    ) {
      setBracketGenerationMode("auto");
      setPreviewMode("preview");
      refetchPreview();
    }
  }, [
    tournamentId,
    currentTournamentData,
    hasBracket,
    previewMode,
    manualClearMode,
    refetchPreview,
  ]);

  // Compute bracket mode (single/double)
  const bracketModeComputed = useMemo(() => {
    const bracketType =
      currentTournamentData?.bracketType ||
      bracketPreview?.stage1?.type ||
      existingBracket?.stages?.[0]?.type ||
      "SingleElimination";

    return bracketType.toLowerCase().includes("double") ? "double" : "single";
  }, [currentTournamentData, bracketPreview, existingBracket]);

  // Prepare players for bracket visualization from manual assignments
  const playersForBracket = useMemo(() => {
    // UPDATED: Use new API structure with brackets array
    if (!bracketPreview?.stage1?.brackets?.[0]?.rounds?.[0]?.matches) return [];

    const players = [];
    bracketPreview.stage1.brackets[0].rounds[0].matches.forEach((match) => {
      // UPDATED: Use player1/player2 objects
      const p1 = match.player1 || {};
      const p2 = match.player2 || {};

      if (p1.name && p1.name !== "TBD") {
        players.push({
          id: `p1-${match.positionInRound}`,
          name: p1.name,
          seed: p1.seed,
          country: p1.country,
        });
      }
      if (p2.name && p2.name !== "TBD") {
        players.push({
          id: `p2-${match.positionInRound}`,
          name: p2.name,
          seed: p2.seed,
          country: p2.country,
        });
      }
    });

    return players;
  }, [bracketPreview]);

  // Transform preview data to bracket data format
  const bracketDataFromPreview = useMemo(() => {
    if (!bracketPreview) return null;

    return {
      tournamentId: bracketPreview.tournamentId,
      isMultiStage: bracketPreview.isMultiStage,
      hasRounds: bracketPreview.stage1?.brackets?.[0]?.rounds?.length > 0,
      canGenerate: true,
      validationErrors: [],
      stage1: {
        type: bracketPreview.stage1?.type,
        ordering: bracketPreview.stage1?.ordering,
        bracketSize: bracketPreview.stage1?.bracketSize,
        totalRounds: bracketPreview.stage1?.brackets?.[0]?.rounds?.length || 0,
        totalMatches:
          bracketPreview.stage1?.brackets?.[0]?.rounds?.reduce(
            (sum, round) => sum + round.matches.length,
            0
          ) || 0,
        brackets: bracketPreview.stage1?.brackets,
      },
      stage2: bracketPreview.stage2
        ? {
            type: bracketPreview.stage2?.type,
            ordering: bracketPreview.stage2?.ordering,
            bracketSize: bracketPreview.stage2?.bracketSize,
            totalRounds:
              bracketPreview.stage2?.brackets?.[0]?.rounds?.length || 0,
            totalMatches:
              bracketPreview.stage2?.brackets?.[0]?.rounds?.reduce(
                (sum, round) => sum + round.matches.length,
                0
              ) || 0,
            brackets: bracketPreview.stage2?.brackets,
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
    isClearing: clearBracketMutation.isPending,
    previewMode,
    bracketGenerationMode,
    manualAssignments,
    manualAssignmentsEdited,
    handlePreviewBracket,
    handleRegenerateRandom,
    handleAssignPlayer,
    handleRemoveAssignment,
    handleCreateBracket,
    handleRefresh,
    handleClearExistingBracket,
    tournamentPlayers,
  };
};
