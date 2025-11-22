import React from "react";
import { useParams, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Spin, Alert } from "antd";
import StepWizard from "../../../components/TournamentWizard/StepWizard";
import Step1General from "../../../components/TournamentWizard/steps/Step1General";
import Step2AddPlayer from "../../../components/TournamentWizard/steps/Step2AddPlayer";
import Step3General from "../../../components/TournamentWizard/steps/Step3General";
import Step4General from "../../../components/TournamentWizard/steps/Step4General";
import Step5General from "../../../components/TournamentWizard/steps/Step5General";
import Step6Review from "../../../components/TournamentWizard/steps/Step6Review";
import { tournamentService } from "../../../services";

const TournamentWizard = () => {
  const { id } = useParams();
  const location = useLocation();

  const isEditMode = !!id;
  const initialStep = location.state?.step || 1;

  // Fetch tournament data if in edit mode
  const {
    data: tournamentData,
    isLoading: isFetchingTournament,
    error: fetchError,
  } = useQuery({
    queryKey: ["tournament", id],
    queryFn: () => tournamentService.getTournament(id),
    enabled: isEditMode && !!id,
    staleTime: 0,
    retry: 1,
  });

  // Steps configuration
  const steps = [
    { number: 1, title: "Setting", component: Step1General },
    { number: 2, title: "Add player", component: Step2AddPlayer },
    { number: 3, title: "Add table", component: Step3General },
    { number: 4, title: "Preview Draw", component: Step4General },
    { number: 5, title: "Upload Flyer", component: Step5General },
    { number: 6, title: "Review", component: Step6Review },
  ];

  const handleComplete = (data) => {
    console.log("Tournament wizard completed:", data);
    // Redirect handled by StepWizard component
  };

  // Loading state for edit mode
  if (isEditMode && isFetchingTournament) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "80vh",
        }}
      >
        <Spin size="large" tip="Loading tournament data..." />
      </div>
    );
  }

  // Error state for edit mode
  if (isEditMode && fetchError) {
    return (
      <div
        style={{
          maxWidth: "600px",
          margin: "100px auto",
          padding: "20px",
        }}
      >
        <Alert
          message="Error Loading Tournament"
          description={
            fetchError.response?.status === 404
              ? "Tournament not found. It may have been deleted."
              : "Failed to load tournament data. Please try again."
          }
          type="error"
          showIcon
        />
      </div>
    );
  }

  // Transform backend data to frontend format for edit mode
  const initialFormData =
    isEditMode && tournamentData
      ? {
          // Basic info
          name: tournamentData.name,
          description: tournamentData.description,
          startDate: tournamentData.startUtc,
          endDate: tournamentData.endUtc,

          // FIX 1: Venue mapping - thêm venue name vào autocomplete
          venueId: tournamentData.venue?.id,
          venue: tournamentData.venue?.name, // Mapping venue name cho autocomplete

          // Settings
          enableOnlineRegistration: tournamentData.isPublic ? "yes" : "no",
          estimatedBracketSize: tournamentData.bracketSizeEstimate,

          // FIX 2: Player type mapping - chuyển từ PascalCase sang lowercase
          playerType: tournamentData.playerType?.toLowerCase(), // "Singles" -> "singles"

          // FIX 2 & 3: Multi-stage settings - Map đúng stageType và stage1Type
          stageType: tournamentData.isMultiStage ? "multi" : "single",
          isMultiStage: tournamentData.isMultiStage,
          advanceToStage2Count: tournamentData.advanceToStage2Count,

          // FIX 3: Stage 1 settings - Map bracketType từ "DoubleElimination" -> "doubleelimination"
          stage1Type: tournamentData.bracketType
            ?.replace(/([A-Z])/g, (match) => match.toLowerCase())
            .replace(/\s+/g, ""), // "DoubleElimination" -> "doubleelimination"

          stage1Ordering:
            tournamentData.stage1Ordering?.toLowerCase() ||
            tournamentData.bracketOrdering?.toLowerCase() ||
            "random",

          // FIX 2: Stage 2 settings - chỉ set khi isMultiStage = true
          stage2Ordering: tournamentData.isMultiStage
            ? tournamentData.stage2Ordering?.toLowerCase() || "random"
            : undefined,

          // Game settings
          gameType: tournamentData.gameType
            ?.replace(/([A-Z])/g, (match) => match.toLowerCase())
            .replace(/\s+/g, ""), // "EightBall" -> "eightball"

          rules: tournamentData.rule?.toLowerCase(), // "WPA" -> "wpa"

          // Race settings
          winnersRaceTo: tournamentData.winnersRaceTo,
          losersRaceTo: tournamentData.losersRaceTo,
          finalsRaceTo: tournamentData.finalsRaceTo,
          breakFormat: tournamentData.breakFormat,

          // Fees
          entryFee: tournamentData.entryFee,
          adminFee: tournamentData.adminFee,
          addedMoney: tournamentData.addedMoney,

          // Payout
          payoutStructure:
            tournamentData.payoutMode === "Custom"
              ? "custom"
              : tournamentData.payoutTemplateId?.toString(),
          totalPrize: tournamentData.totalPrize,

          // Flyer
          flyerUrl: tournamentData.flyerUrl,

          // Stats
          totalPlayers: tournamentData.totalPlayers,
          totalTables: tournamentData.totalTables,
        }
      : {};

  return (
    <StepWizard
      steps={steps}
      onComplete={handleComplete}
      tournamentId={id ? parseInt(id) : null}
      isEditMode={isEditMode}
      initialStep={initialStep}
      initialState={{
        step: initialStep,
        formData: initialFormData,
        tournamentId: id ? parseInt(id) : null,
        tournamentData: tournamentData,
        isUpdateMode: isEditMode,
      }}
    />
  );
};

export default TournamentWizard;
