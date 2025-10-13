import React from "react";
import { useParams, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Spin, Alert } from "antd";
import StepWizard from "../../../components/TournamentWizard/StepWizard";
import Step1General from "../../../components/TournamentWizard/steps/Step1General";
import Step2AddPlayer from "../../../components/TournamentWizard/steps/Step2AddPlayer";
import Step3General from "../../../components/TournamentWizard/steps/Step3General";
import Step4Preview from "../../../components/TournamentWizard/steps/Step4Preview";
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
    { number: 4, title: "Preview Draw", component: Step4Preview },
    { number: 5, title: "Upload Flyer", component: Step5General },
    { number: 6, title: "Review", component: Step6Review },
  ];

  const handleComplete = (data) => {
    console.log("Tournament wizard completed:", data);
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
          venueId: tournamentData.venue?.id,
          venue: tournamentData.venue,

          // Settings
          enableOnlineRegistration: tournamentData.isPublic ? "yes" : "no",
          estimatedBracketSize: tournamentData.bracketSizeEstimate,
          playerType: tournamentData.playerType?.toLowerCase(),
          tournamentType: tournamentData.bracketType?.toLowerCase(),
          gameType: tournamentData.gameType?.toLowerCase(),
          rules: tournamentData.rule?.toLowerCase(),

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
