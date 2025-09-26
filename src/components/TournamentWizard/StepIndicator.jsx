import React from "react";

const StepIndicator = ({ steps, currentStep, onStepClick }) => {
  const handleStepClick = (stepNumber) => {
    if (onStepClick) {
      // Allow clicking on any step
      onStepClick(stepNumber);
    }
  };

  return (
    <div className="step-indicator-vertical">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep;
        const isClickable = true;

        return (
          <div
            key={stepNumber}
            className={`step-indicator-vertical__item ${
              isActive ? "active" : ""
            } ${isCompleted ? "completed" : ""} ${
              isClickable ? "clickable" : ""
            }`}
            onClick={() => handleStepClick(stepNumber)}
          >
            <div className="step-indicator-vertical__circle">{stepNumber}</div>
            <span className="step-indicator-vertical__title">{step.title}</span>
          </div>
        );
      })}
    </div>
  );
};

export default StepIndicator;
