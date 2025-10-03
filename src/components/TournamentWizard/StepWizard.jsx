import { Card, Col, Row, message } from "antd";
import { useState } from "react";
import StepIndicator from "./StepIndicator";
import { tournamentService } from "../../services";
import "./stepWizard.css";

const StepWizard = ({ steps, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [tournamentId, setTournamentId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const totalSteps = steps.length;

  // Mapping functions to convert frontend values to backend enum values
  const mapPlayerType = (value) => {
    const mapping = {
      individual: "Singles",
      team: "Teams",
    };
    return mapping[value] || "Singles";
  };

  const mapBracketType = (value) => {
    const mapping = {
      single_elimination: "SingleElimination",
      double_elimination: "DoubleElimination",
      round_robin: "RoundRobin",
      swiss: "Swiss",
    };
    return mapping[value] || "SingleElimination";
  };

  const mapGameType = (value) => {
    const mapping = {
      "8ball": "EightBall",
      "9ball": "NineBall",
      "10ball": "TenBall",
      straight: "StraightPool",
    };
    return mapping[value] || "EightBall";
  };

  const mapRuleType = (value) => {
    const mapping = {
      wpa: "WPA",
      bca: "BCA",
      custom: "Custom",
    };
    return mapping[value] || "WPA";
  };

  const handleNext = async (stepData) => {
    const updatedFormData = { ...formData, ...stepData };
    setFormData(updatedFormData);

    // Nếu từ step 1 sang step 2, gọi API tạo tournament
    if (currentStep === 1) {
      try {
        setIsLoading(true);

        // Prepare data for API - match backend expected format
        const tournamentData = {
          name: updatedFormData.name,
          startUtc: updatedFormData.startDate
            ? updatedFormData.startDate.format
              ? updatedFormData.startDate.toISOString()
              : new Date(updatedFormData.startDate).toISOString()
            : new Date().toISOString(),
          endUtc: updatedFormData.endDate
            ? updatedFormData.endDate.format
              ? updatedFormData.endDate.toISOString()
              : new Date(updatedFormData.endDate).toISOString()
            : new Date().toISOString(),
          venueId: parseInt(updatedFormData.venueId) || 1,
          isPublic: updatedFormData.enableOnlineRegistration === "yes",
          onlineRegistrationEnabled:
            updatedFormData.enableOnlineRegistration === "yes",
          bracketSizeEstimate:
            parseInt(updatedFormData.estimatedBracketSize) || 0,
          playerType: mapPlayerType(updatedFormData.playerType),
          bracketType: mapBracketType(updatedFormData.tournamentType),
          gameType: mapGameType(updatedFormData.gameType),
          bracketOrdering: "Random",
          winnersRaceTo: parseInt(updatedFormData.winnersRaceTo) || 0,
          losersRaceTo: parseInt(updatedFormData.losersRaceTo) || 0,
          finalsRaceTo: parseInt(updatedFormData.finalsRaceTo) || 0,
          rule: mapRuleType(updatedFormData.rules),
          breakFormat: updatedFormData.breakFormat || "WinnerBreak",
          entryFee: parseFloat(updatedFormData.entryFee) || 0,
          adminFee: parseFloat(updatedFormData.adminFee) || 0,
          addedMoney: parseFloat(updatedFormData.addedMoney) || 0,
          payoutMode:
            updatedFormData.payoutStructure === "custom"
              ? "Custom"
              : "Template",
          payoutTemplateId:
            updatedFormData.payoutStructure === "custom"
              ? 0
              : parseInt(updatedFormData.payoutStructure) || 0,
          totalPrize:
            updatedFormData.payoutStructure === "custom"
              ? parseFloat(updatedFormData.totalPrize) || 0
              : 0,
        };

        console.log("Creating tournament with data:", tournamentData);
        console.log(
          "API payload format check:",
          JSON.stringify(tournamentData, null, 2)
        );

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
