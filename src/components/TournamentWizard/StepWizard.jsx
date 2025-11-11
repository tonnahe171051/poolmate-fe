import { Card, Col, Row, message } from "antd";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ENUM_MAPPINGS } from "../../constants/tournamentOptions";
import { tournamentService } from "../../services";
import StepIndicator from "./StepIndicator";
import "./stepWizard.css";

// Helper: Map enum values from frontend to backend format
const mapEnumValue = (category, value, defaultValue = null) => {
  const mapping = ENUM_MAPPINGS[category];
  if (!mapping) {
    console.warn(`No mapping found for category: ${category}`);
    return defaultValue;
  }
  return mapping[value] || defaultValue || value;
};

// Helper: Format date to ISO string
const formatDate = (date) => {
  if (!date) return new Date().toISOString();
  if (date.format) return date.toISOString();
  return new Date(date).toISOString();
};

// Helper: Build tournament update payload
const buildUpdatePayload = (formData) => {
  const isMultiStage = formData.stageType === "multi";

  const payload = {
    name: formData.name?.trim(),
    description: formData.description?.trim(),
    startUtc: formatDate(formData.startDate),
    endUtc: formatDate(formData.endDate),
    venueId: parseInt(formData.venueId) || undefined,

    isPublic: formData.enableOnlineRegistration === "yes",
    onlineRegistrationEnabled: formData.enableOnlineRegistration === "yes",
    bracketSizeEstimate: parseInt(formData.estimatedBracketSize) || undefined,

    // Map enums
    playerType: mapEnumValue("playerType", formData.playerType),
    gameType: mapEnumValue("gameType", formData.gameType),
    rule: mapEnumValue("ruleType", formData.rules),
    breakFormat: formData.breakFormat,

    // Multi-stage settings (matching backend UpdateAsync logic)
    isMultiStage: isMultiStage,

    // Stage1 settings (Priority: Stage1Type > BracketType for multi, only BracketType for single)
    stage1Type: mapEnumValue("bracketType", formData.stage1Type),
    bracketType: mapEnumValue("bracketType", formData.stage1Type),

    // Stage1 ordering (Priority: Stage1Ordering > BracketOrdering for multi, only BracketOrdering for single)
    stage1Ordering: mapEnumValue(
      "bracketOrdering",
      formData.stage1Ordering || "random"
    ),
    bracketOrdering: mapEnumValue(
      "bracketOrdering",
      formData.stage1Ordering || "random"
    ),

    // Stage2 settings (only for multi-stage, will be ignored by backend for single-stage)
    advanceToStage2Count: isMultiStage
      ? parseInt(formData.advanceToStage2Count) || undefined
      : undefined,
    stage2Ordering: isMultiStage
      ? mapEnumValue("bracketOrdering", formData.stage2Ordering || "random")
      : undefined,

    winnersRaceTo: parseInt(formData.winnersRaceTo) || undefined,
    losersRaceTo: parseInt(formData.losersRaceTo) || undefined,
    finalsRaceTo: parseInt(formData.finalsRaceTo) || undefined,

    entryFee: formData.entryFee ? parseFloat(formData.entryFee) : undefined,
    adminFee: formData.adminFee ? parseFloat(formData.adminFee) : undefined,
    addedMoney: formData.addedMoney
      ? parseFloat(formData.addedMoney)
      : undefined,

    payoutMode: formData.payoutStructure === "custom" ? "Custom" : "Template",
    payoutTemplateId:
      formData.payoutStructure === "custom"
        ? undefined
        : parseInt(formData.payoutStructure) || undefined,
    totalPrize:
      formData.payoutStructure === "custom" && formData.totalPrize
        ? parseFloat(formData.totalPrize)
        : undefined,
  };

  // Remove undefined values
  Object.keys(payload).forEach(
    (key) => payload[key] === undefined && delete payload[key]
  );
  return payload;
};

// Helper: Build tournament create payload
const buildCreatePayload = (formData) => {
  const isMultiStage = formData.stageType === "multi";

  // Determine bracket settings based on stage type (matching backend logic)
  const bracketType = mapEnumValue(
    "bracketType",
    formData.stage1Type,
    "DoubleElimination"
  );
  const bracketOrdering = mapEnumValue(
    "bracketOrdering",
    formData.stage1Ordering || "random",
    "Random"
  );
  const stage2Ordering = mapEnumValue(
    "bracketOrdering",
    formData.stage2Ordering || "random",
    "Random"
  );

  const payload = {
    name: formData.name?.trim() || "Untitled Tournament",
    startUtc: formatDate(formData.startDate),
    endUtc: formatDate(formData.endDate),
    venueId: parseInt(formData.venueId) || null,
    isPublic: formData.enableOnlineRegistration === "yes",
    onlineRegistrationEnabled: formData.enableOnlineRegistration === "yes",
    bracketSizeEstimate: parseInt(formData.estimatedBracketSize) || 8,

    playerType: mapEnumValue("playerType", formData.playerType, "Singles"),
    gameType: mapEnumValue("gameType", formData.gameType, "NineBall"),
    rule: mapEnumValue("ruleType", formData.rules, "WPA"),
    breakFormat: formData.breakFormat || "WinnerBreak",

    // Multi-stage settings (matching backend CreateAsync logic)
    isMultiStage: isMultiStage,
    advanceToStage2Count: isMultiStage
      ? parseInt(formData.advanceToStage2Count) || null
      : null,
    stage1Ordering: bracketOrdering, // Sync with BracketOrdering
    stage2Ordering: stage2Ordering,

    // Bracket settings (synced with Stage1)
    bracketType: bracketType,
    bracketOrdering: bracketOrdering,

    winnersRaceTo: parseInt(formData.winnersRaceTo) || null,
    losersRaceTo: parseInt(formData.losersRaceTo) || null,
    finalsRaceTo: parseInt(formData.finalsRaceTo) || null,

    entryFee: formData.entryFee ? parseFloat(formData.entryFee) : null,
    adminFee: formData.adminFee ? parseFloat(formData.adminFee) : null,
    addedMoney: formData.addedMoney ? parseFloat(formData.addedMoney) : null,

    payoutMode: formData.payoutStructure === "custom" ? "Custom" : "Template",
    payoutTemplateId:
      formData.payoutStructure === "custom"
        ? null
        : parseInt(formData.payoutStructure) || null,
    totalPrize:
      formData.payoutStructure === "custom" && formData.totalPrize
        ? parseFloat(formData.totalPrize)
        : null,
  };

  return payload;
};

const StepWizard = ({
  steps,
  onComplete,
  tournamentId: propTournamentId,
  isEditMode: propIsEditMode,
  initialStep: propInitialStep,
  initialState,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isEditMode = propIsEditMode || location.pathname.includes("/edit/");
  const tournamentIdFromUrl =
    propTournamentId ||
    (isEditMode ? parseInt(location.pathname.split("/edit/")[1]) : null);

  const [currentStep, setCurrentStep] = useState(
    propInitialStep || initialState?.step || 1
  );
  const [formData, setFormData] = useState(initialState?.formData || {});
  const [tournamentId, setTournamentId] = useState(
    tournamentIdFromUrl || initialState?.tournamentId || null
  );
  const [tournamentData, setTournamentData] = useState(
    initialState?.tournamentData || null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(
    isEditMode || initialState?.isUpdateMode || false
  );

  useEffect(() => {
    if (isEditMode && tournamentIdFromUrl) {
      setTournamentId(tournamentIdFromUrl);
      setIsUpdateMode(true);

      if (initialState) {
        setCurrentStep(propInitialStep || initialState.step || 1);
        setFormData(initialState.formData || {});
        setTournamentData(initialState.tournamentData || null);
      }
    }
  }, [isEditMode, tournamentIdFromUrl, propInitialStep, initialState]);

  const totalSteps = steps.length;

  // Handle tournament creation
  const handleCreate = async (updatedFormData) => {
    setIsLoading(true);
    try {
      const payload = buildCreatePayload(updatedFormData);
      const result = await tournamentService.createTournament(payload);
      const newTournamentId = result.id;

      message.success("Tournament created successfully!");
      navigate(`/builder/edit/${newTournamentId}`, {
        state: {
          step: 2,
          formData: updatedFormData,
          tournamentId: newTournamentId,
          tournamentData: { id: newTournamentId, ...payload },
          isUpdateMode: true,
        },
        replace: true,
      });
    } catch (error) {
      console.error("Error creating tournament:", error);
      const status = error.response?.status;
      if (status === 500)
        message.error("Server error occurred. Please try again.");
      else if (status === 400)
        message.error("Invalid data provided. Please check your inputs.");
      else message.error("Failed to create tournament. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle tournament update
  const handleUpdate = async (updatedFormData) => {
    setIsLoading(true);
    try {
      const payload = buildUpdatePayload(updatedFormData);
      await tournamentService.updateTournament(tournamentId, payload);
      message.success("Tournament updated successfully!");

      if (currentStep < totalSteps) {
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        navigate(`/builder/edit/${tournamentId}`, {
          state: {
            step: nextStep,
            formData: updatedFormData,
            tournamentId,
            tournamentData,
            isUpdateMode: true,
          },
          replace: true,
        });
      }
    } catch (error) {
      console.error("Error updating tournament:", error);
      message.error("Failed to update tournament. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Main handler for Next button
  const handleNext = async (stepData) => {
    const updatedFormData = { ...formData, ...stepData };
    setFormData(updatedFormData);

    // Update mode: Always update tournament
    if (isUpdateMode && tournamentId) {
      await handleUpdate(updatedFormData);
    }
    // Create mode: Create on step 1
    else if (currentStep === 1 && !isUpdateMode) {
      await handleCreate(updatedFormData);
    }
    // Final step
    else if (currentStep === totalSteps) {
      onComplete({
        formData: updatedFormData,
        tournamentId,
        tournamentData,
        isUpdateMode,
      });
    }
    // Normal navigation
    else {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      if (tournamentId) {
        navigate(`/builder/edit/${tournamentId}`, {
          state: {
            step: nextStep,
            formData: updatedFormData,
            tournamentId,
            tournamentData,
            isUpdateMode: true,
          },
          replace: true,
        });
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      if (tournamentId && isUpdateMode) {
        navigate(`/builder/edit/${tournamentId}`, {
          state: {
            step: prevStep,
            formData,
            tournamentId,
            tournamentData,
            isUpdateMode: true,
          },
          replace: true,
        });
      }
    }
  };

  const handleClear = () => setFormData({});

  const handleStepClick = (stepNumber) => {
    if (isUpdateMode || stepNumber <= currentStep) {
      setCurrentStep(stepNumber);
      if (tournamentId && isUpdateMode) {
        navigate(`/builder/edit/${tournamentId}`, {
          state: {
            step: stepNumber,
            formData,
            tournamentId,
            tournamentData,
            isUpdateMode: true,
          },
          replace: true,
        });
      }
    } else {
      message.warning("Please complete the current step first.");
    }
  };

  const currentStepConfig = steps[currentStep - 1];

  return (
    <div className="step-wizard">
      <div className="step-wizard__container">
        <Card className="step-wizard__card">
          <Row gutter={0} className="step-wizard__row">
            {/* Left Side - Step Indicator */}
            <Col span={6} className="step-wizard__sidebar">
              <StepIndicator
                steps={steps.map((step) => ({
                  title: step.title,
                  number: step.number,
                }))}
                currentStep={currentStep}
                onStepClick={handleStepClick}
              />

              {/* Edit mode indicator */}
              {isUpdateMode && tournamentId && (
                <div
                  style={{
                    padding: "12px",
                    background: "#f6ffed",
                    border: "1px solid #b7eb8f",
                    borderRadius: "6px",
                    marginTop: "16px",
                    fontSize: "12px",
                  }}
                >
                  <div style={{ color: "#52c41a", fontWeight: "bold" }}>
                    ✅ EDIT MODE
                  </div>
                  <div style={{ color: "#666" }}>
                    Tournament ID: {tournamentId}
                  </div>
                </div>
              )}
            </Col>

            {/* Right Side - Step Content */}
            <Col
              span={18}
              className="step-wizard__content"
              style={{
                height: "calc(100vh - 100px)",
                overflowY: "auto",
                padding: "24px",
              }}
            >
              {currentStepConfig?.component ? (
                <currentStepConfig.component
                  data={formData}
                  onNext={handleNext}
                  onBack={handleBack}
                  onClear={handleClear}
                  isFirstStep={currentStep === 1}
                  isLastStep={currentStep === totalSteps}
                  isLoading={isLoading}
                  tournamentId={tournamentId}
                  tournamentData={tournamentData}
                  isUpdateMode={isUpdateMode}
                />
              ) : (
                <div>No step configuration found</div>
              )}
            </Col>
          </Row>
        </Card>
      </div>
    </div>
  );
};

export default StepWizard;
