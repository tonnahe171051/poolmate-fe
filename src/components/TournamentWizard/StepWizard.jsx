import { Card, Col, Row, message } from "antd";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { tournamentService } from "../../services";
import { buildTournamentPayload } from "../../utils/tournament/tournamentPayloadBuilder";
import { validateTournamentData } from "../../utils/validation";
import StepIndicator from "./StepIndicator";
import "./stepWizard.css";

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
  const queryClient = useQueryClient();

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
      // Validate form data before creating
      const validationErrors = validateTournamentData(updatedFormData);
      if (validationErrors.length > 0) {
        const errorMessage = validationErrors
          .map((e) => `• ${e.message}`)
          .join("\n");
        message.error({
          content: (
            <div>
              <div style={{ fontWeight: "bold", marginBottom: 8 }}>
                Please fix the following errors:
              </div>
              <div style={{ whiteSpace: "pre-line" }}>{errorMessage}</div>
            </div>
          ),
          duration: 5,
        });
        setIsLoading(false);
        return;
      }

      // Build payload using centralized utility
      const payload = buildTournamentPayload(updatedFormData, false);
      console.log("Creating tournament with payload:", payload);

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
      else
        message.error(
          error.message || "Failed to create tournament. Please try again."
        );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle tournament update
  const handleUpdate = async (updatedFormData) => {
    setIsLoading(true);
    try {
      // Validate form data before updating
      const validationErrors = validateTournamentData(updatedFormData);
      if (validationErrors.length > 0) {
        const errorMessage = validationErrors
          .map((e) => `• ${e.message}`)
          .join("\n");
        message.error({
          content: (
            <div>
              <div style={{ fontWeight: "bold", marginBottom: 8 }}>
                Please fix the following errors:
              </div>
              <div style={{ whiteSpace: "pre-line" }}>{errorMessage}</div>
            </div>
          ),
          duration: 5,
        });
        setIsLoading(false);
        return;
      }

      // Build payload using centralized utility (isUpdate = true)
      const payload = buildTournamentPayload(updatedFormData, true);
      console.log("Updating tournament with payload:", payload);

      await tournamentService.updateTournament(tournamentId, payload);

      // Invalidate React Query cache to refetch latest data
      await queryClient.invalidateQueries(["tournament", tournamentId]);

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
            <Col
              xs={24}
              sm={24}
              md={5}
              lg={5}
              xl={5}
              className="step-wizard__sidebar"
            >
              <StepIndicator
                steps={steps.map((step) => ({
                  title: step.title,
                  number: step.number,
                }))}
                currentStep={currentStep}
                onStepClick={handleStepClick}
              />
            </Col>

            {/* Right Side - Step Content */}
            <Col
              xs={24}
              sm={24}
              md={19}
              lg={19}
              xl={19}
              className="step-wizard__content"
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
