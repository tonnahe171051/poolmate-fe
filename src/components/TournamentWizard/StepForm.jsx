import React, { useState, useEffect } from "react";
import { Button, Row, Col } from "antd";
import FormField from "./FormField";

const StepForm = ({
  title,
  fields,
  data,
  onNext,
  onBack,
  onClear,
  isFirstStep,
  isLastStep,
  layout = "vertical",
}) => {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    // Initialize form data from props
    const initialData = {};
    fields.forEach((field) => {
      initialData[field.name] = data[field.name] || field.defaultValue || "";
    });
    setFormData(initialData);
  }, [fields, data]);

  const handleFieldChange = (fieldName, value) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleNext = () => {
    onNext(formData);
  };

  const handleClear = () => {
    const clearedData = {};
    fields.forEach((field) => {
      clearedData[field.name] = field.defaultValue || "";
    });
    setFormData(clearedData);
    onClear();
  };

  const validateForm = () => {
    return fields.every((field) => {
      if (field.required) {
        return formData[field.name] && formData[field.name] !== "";
      }
      return true;
    });
  };

  // Debug props
  console.log("StepForm props:", { onNext, onBack, onClear, isFirstStep, isLastStep });

  return (
    <div className="step-form">
      <h2 className="step-form__title">{title}</h2>

      <div className="step-form__fields">
        <Row gutter={[16, 16]}>
          {fields.map((field) => (
            <Col
              key={field.name}
              span={field.span || (layout === "horizontal" ? 12 : 24)}
            >
              <FormField
                field={field}
                value={formData[field.name]}
                onChange={handleFieldChange}
                className={field.className}
              />
            </Col>
          ))}
        </Row>
      </div>

      <div className="step-form__actions">
        <div className="step-form__actions-left">
          {!isFirstStep && (
            <Button onClick={onBack} size="large">
              Back
            </Button>
          )}
        </div>

        <div className="step-form__actions-right">
          <Button
            onClick={handleClear}
            size="large"
            style={{ marginRight: 16 }}
          >
            Clear
          </Button>

          <Button
            type="primary"
            onClick={handleNext}
            size="large"
            disabled={!validateForm()}
            className="step-form__next-btn"
          >
            {isLastStep
              ? "Create Tournament"
              : `Go to Step ${parseInt(title.split(" ")[1]) + 1}`}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StepForm;
