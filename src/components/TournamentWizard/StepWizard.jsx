import { Card, Col, Row } from "antd";
import { useState } from "react";
import StepIndicator from "./StepIndicator";
import Step2AddPlayer from "./steps/Step2AddPlayer"; // eslint-disable-line no-unused-vars
import "./stepWizard.css";

const StepWizard = ({ steps, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});

  const totalSteps = steps.length;

  const handleNext = (stepData) => {
    setFormData((prev) => ({ ...prev, ...stepData }));

    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      // Final step - submit all data
      onComplete({ ...formData, ...stepData });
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
                height: 'calc(100vh - 100px)', 
                overflowY: 'auto',
                padding: '24px'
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
