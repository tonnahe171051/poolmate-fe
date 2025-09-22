import React from "react";

const StepIndicator = ({ steps, currentStep }) => {
  return (
    <div className="step-indicator-vertical">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep;

        return (
          <div
            key={stepNumber}
            className={`step-indicator-vertical__item ${
              isActive ? "active" : ""
            } ${isCompleted ? "completed" : ""}`}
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
