import { Card, Col, Row, message } from "antd";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ENUM_MAPPINGS } from "../../constants/tournamentOptions";
import { tournamentService } from "../../services";
import StepIndicator from "./StepIndicator";
import "./stepWizard.css";

// Helper function to safely map enum values
const mapEnumValue = (category, value, defaultValue = null) => {
  const mapping = ENUM_MAPPINGS[category];
  if (!mapping) {
    console.warn(`No mapping found for category: ${category}`);
    return defaultValue;
  }

  const mappedValue = mapping[value];
  if (!mappedValue && defaultValue) {
    console.warn(
      `No mapping found for ${category}.${value}, using default: ${defaultValue}`
    );
    return defaultValue;
  }

  return mappedValue || value;
};

const StepWizard = ({
  steps,
  onComplete,
  tournamentId: propTournamentId,
  isEditMode: propIsEditMode,
  initialStep: propInitialStep,
  initialState,
}) => {
  const navigate = useNavigate(); // ✅ ADD navigation
  const location = useLocation(); // ✅ ADD location

  // ✅ Use props first, then fallback to URL/state detection
  const isEditMode = propIsEditMode || location.pathname.includes("/edit/");
  const tournamentIdFromUrl =
    propTournamentId ||
    (isEditMode ? parseInt(location.pathname.split("/edit/")[1]) : null);

  const [currentStep, setCurrentStep] = useState(
    propInitialStep || initialState?.step || 1 // ✅ Allow starting from specific step
  );
  const [formData, setFormData] = useState(
    initialState?.formData || {} // ✅ Restore form data from navigation
  );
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
      } else {
        setCurrentStep(propInitialStep || 1);
      }
    }
  }, [isEditMode, tournamentIdFromUrl, propInitialStep, initialState]);

  const totalSteps = steps.length;

  const handleNext = async (stepData) => {
    const updatedFormData = { ...formData, ...stepData };
    setFormData(updatedFormData);

    // Create tournament on first step, then navigate to edit mode
    if (currentStep === 1 && !isUpdateMode) {
      try {
        setIsLoading(true);

        // Enhanced date formatting
        const formatDate = (date) => {
          if (!date) return new Date().toISOString();
          if (date.format) return date.toISOString();
          return new Date(date).toISOString();
        };

        const createTournamentData = {
          name: updatedFormData.name?.trim() || "Untitled Tournament",
          startUtc: formatDate(updatedFormData.startDate),
          endUtc: formatDate(updatedFormData.endDate),
          venueId: parseInt(updatedFormData.venueId) || null,
          isPublic: updatedFormData.enableOnlineRegistration === "yes",
          onlineRegistrationEnabled:
            updatedFormData.enableOnlineRegistration === "yes",
          bracketSizeEstimate:
            parseInt(updatedFormData.estimatedBracketSize) || 8,

          playerType: mapEnumValue(
            "playerType",
            updatedFormData.playerType,
            "Singles"
          ),
          bracketType: mapEnumValue(
            "bracketType",
            updatedFormData.tournamentType,
            "SingleElimination"
          ),
          gameType: mapEnumValue(
            "gameType",
            updatedFormData.gameType,
            "EightBall"
          ),
          rule: mapEnumValue("ruleType", updatedFormData.rules, "WPA"),

          bracketOrdering: "Random",
          winnersRaceTo: parseInt(updatedFormData.winnersRaceTo) || null,
          losersRaceTo: parseInt(updatedFormData.losersRaceTo) || null,
          finalsRaceTo: parseInt(updatedFormData.finalsRaceTo) || null,
          breakFormat: updatedFormData.breakFormat || "WinnerBreak",

          entryFee: updatedFormData.entryFee
            ? parseFloat(updatedFormData.entryFee)
            : null,
          adminFee: updatedFormData.adminFee
            ? parseFloat(updatedFormData.adminFee)
            : null,
          addedMoney: updatedFormData.addedMoney
            ? parseFloat(updatedFormData.addedMoney)
            : null,

          payoutMode:
            updatedFormData.payoutStructure === "custom"
              ? "Custom"
              : "Template",
          payoutTemplateId:
            updatedFormData.payoutStructure === "custom"
              ? null
              : parseInt(updatedFormData.payoutStructure) || null,
          totalPrize:
            updatedFormData.payoutStructure === "custom" &&
            updatedFormData.totalPrize
              ? parseFloat(updatedFormData.totalPrize)
              : null,
        };

        const result = await tournamentService.createTournament(
          createTournamentData
        );
        const newTournamentId = result.id;
        const mockTournamentData = {
          id: newTournamentId,
          name: updatedFormData.name,
          ...createTournamentData,
        };

        message.success("Tournament created successfully!");
        navigate(`/builder/edit/${newTournamentId}`, {
          state: {
            step: 2, // Go to step 2
            formData: updatedFormData,
            tournamentId: newTournamentId,
            tournamentData: mockTournamentData,
            isUpdateMode: true,
          },
          replace: true, // Replace current history entry
        });

        return;
      } catch (error) {
        console.error("Error creating tournament:", error);

        if (error.response?.status === 500) {
          message.error("Server error occurred. Please try again.");
        } else if (error.response?.status === 400) {
          message.error("Invalid data provided. Please check your inputs.");
        } else {
          message.error("Failed to create tournament. Please try again.");
        }
        return;
      } finally {
        setIsLoading(false);
      }
    } else {
      // Navigate to next step in update mode
      if (currentStep < totalSteps) {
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
      } else {
        // Final step - complete wizard
        onComplete({
          formData: updatedFormData,
          tournamentId,
          tournamentData,
          isUpdateMode,
        });
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);

      // ✅ Update URL for back navigation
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

  const handleClear = () => {
    setFormData({});
  };

  const handleStepClick = (stepNumber) => {
    if (isUpdateMode || stepNumber <= currentStep) {
      setCurrentStep(stepNumber);

      // ✅ Update URL for step navigation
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

  // Helper function to update tournament (for later steps)
  const updateTournamentData = async (updates) => {
    if (!tournamentId || !isUpdateMode) {
      console.warn("Cannot update: Not in update mode or no tournament ID");
      return false;
    }

    try {
      setIsLoading(true);
      await tournamentService.updateTournament(tournamentId, updates);

      // Update local state instead of GET call
      const updatedTournamentData = { ...tournamentData, ...updates };
      setTournamentData(updatedTournamentData);

      message.success("Tournament updated successfully!");
      return true;
    } catch (error) {
      console.error("Error updating tournament:", error);
      message.error("Failed to update tournament.");
      return false;
    } finally {
      setIsLoading(false);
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

              {/* Show update mode indicator */}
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
                  <div style={{ color: "#666", fontSize: "10px" }}>
                    URL: /builder/edit/{tournamentId}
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
                  // Props for UPDATE MODE
                  tournamentId={tournamentId}
                  tournamentData={tournamentData}
                  isUpdateMode={isUpdateMode}
                  updateTournamentData={updateTournamentData}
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
