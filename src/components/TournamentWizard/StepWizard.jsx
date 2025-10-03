import { Card, Col, Row, message } from "antd";
import { useState } from "react";
import StepIndicator from "./StepIndicator";
import Step2AddPlayer from "./steps/Step2AddPlayer"; // eslint-disable-line no-unused-vars
import { tournamentService } from "../../services";
import "./stepWizard.css";

const StepWizard = ({ steps, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [tournamentId, setTournamentId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const totalSteps = steps.length;

  const handleNext = async (stepData) => {
    const updatedFormData = { ...formData, ...stepData };
    setFormData(updatedFormData);

    // Nếu từ step 1 sang step 2, gọi API tạo tournament
    if (currentStep === 1) {
      try {
        setIsLoading(true);

        // Prepare data for API
        const tournamentData = {
          name: updatedFormData.name,
          description: updatedFormData.description,
          startDate:
            updatedFormData.startDate?.format("YYYY-MM-DD HH:mm:ss") ||
            updatedFormData.startDate,
          endDate:
            updatedFormData.endDate?.format("YYYY-MM-DD HH:mm:ss") ||
            updatedFormData.endDate,
          venueId: 1, // Temp venue ID, should be from venue selection
          isPublic: updatedFormData.enableOnlineRegistration === "yes",
          onlineRegistrationEnabled:
            updatedFormData.enableOnlineRegistration === "yes",
          bracketSizeEstimate: parseInt(updatedFormData.estimatedBracketSize),
          playerType: updatedFormData.playerType,
          bracketType: updatedFormData.tournamentType,
          gameType: updatedFormData.gameType,
          bracketOrdering: "Random",
          winnersRaceTo: parseInt(updatedFormData.winnersRaceTo),
          losersRaceTo: parseInt(updatedFormData.losersRaceTo),
          finalsRaceTo: parseInt(updatedFormData.finalsRaceTo),
          rule: updatedFormData.rules,
          breakFormat: "WinnerBreak",
          entryFee: parseFloat(updatedFormData.entryFee) || 0,
          adminFee: parseFloat(updatedFormData.adminFee) || 0,
          addedMoney: parseFloat(updatedFormData.addedMoney) || 0,
          payoutMode: "Template",
          payoutTemplateId: parseInt(updatedFormData.payoutStructure),
          totalPrize: 0, // Sẽ được tính bởi backend
        };

        console.log("Creating tournament with data:", tournamentData);

        const result = await tournamentService.createTournament(tournamentData);
        setTournamentId(result.id);

        message.success("Tournament created successfully!");

        // Move to next step
        if (currentStep < totalSteps) {
          setCurrentStep(currentStep + 1);
        }
      } catch (error) {
        console.error("Error creating tournament:", error);
        message.error(
          "Failed to create tournament. Please check your data and try again."
        );
        return; // Don't proceed to next step on error
      } finally {
        setIsLoading(false);
      }
    } else {
      // For other steps, just move forward normally
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
      } else {
        // Final step - submit all data
        onComplete(updatedFormData);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClear = () => {
    setFormData({});
    // Reset current step form if needed
  };

  const handleStepClick = (stepNumber) => {
    console.log("Step clicked:", stepNumber);
    setCurrentStep(stepNumber);
  };

  const currentStepConfig = steps[currentStep - 1];
  console.log("Current step config:", currentStepConfig);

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
                />
              ) : (
                <div></div>
              )}
            </Col>
          </Row>
        </Card>
      </div>
    </div>
  );
};

export default StepWizard;
