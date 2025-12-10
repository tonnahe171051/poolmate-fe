import { Button, Col, message, Row } from "antd";
import { useEffect, useRef, useState } from "react";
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
  isLoading = false,
  onChange,
  children,
  customActions,
  nextButtonText,
  hideClearButton = false,
}) => {
  const [formData, setFormData] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const isInitialized = useRef(false);

  useEffect(() => {
    // Only initialize once, don't reset on fields change
    if (!isInitialized.current) {
      const initialData = {};
      fields.forEach((field) => {
        initialData[field.name] = data[field.name] || field.defaultValue || "";
      });
      setFormData(initialData);
      isInitialized.current = true;
    }
  }, [fields, data]);

  const handleFieldChange = (fieldName, value) => {
    const newFormData = {
      ...formData,
      [fieldName]: value,
    };
    setFormData(newFormData);

    if (onChange) {
      onChange(newFormData);
    }
  };

  const handleNext = async () => {
    const validationResult = await validateForm();

    if (validationResult.isValid) {
      setValidationErrors({});
      onNext(formData);
    } else {
      // Set validation errors to display them
      setValidationErrors(validationResult.errors);

      // Show all validation errors in messages
      const errorMessages = Object.entries(validationResult.errors);
      if (errorMessages.length > 0) {
        // Show first 3 errors to avoid overwhelming the user
        errorMessages.slice(0, 3).forEach(([fieldName, errorMsg]) => {
          message.error(errorMsg);
        });

        if (errorMessages.length > 3) {
          message.warning(
            `And ${errorMessages.length - 3} more field(s) need attention`
          );
        }
      }

      console.log("Validation errors:", validationResult.errors);
    }
  };

  const handleClear = () => {
    const clearedData = {};
    fields.forEach((field) => {
      clearedData[field.name] = field.defaultValue || "";
    });
    setFormData(clearedData);
    onClear();
  };

  const validateForm = async () => {
    const errors = {};

    for (const field of fields) {
      const value = formData[field.name];

      // Basic required validation
      if (field.required && (!value || value === "")) {
        errors[field.name] = `${field.label} is required`;
        continue;
      }

      // Advanced validation rules
      if (field.rules && Array.isArray(field.rules)) {
        for (const rule of field.rules) {
          try {
            if (rule.required && (!value || value === "")) {
              errors[field.name] = rule.message || `${field.label} is required`;
              break;
            }

            if (rule.validator && typeof rule.validator === "function") {
              await rule.validator(field.name, value);
            }

            if (
              rule.min &&
              typeof value === "string" &&
              value.length < rule.min
            ) {
              errors[field.name] =
                rule.message ||
                `${field.label} must be at least ${rule.min} characters`;
              break;
            }

            if (
              rule.max &&
              typeof value === "string" &&
              value.length > rule.max
            ) {
              errors[field.name] =
                rule.message ||
                `${field.label} cannot exceed ${rule.max} characters`;
              break;
            }

            if (
              rule.whitespace &&
              typeof value === "string" &&
              value.trim() === ""
            ) {
              errors[field.name] =
                rule.message || `${field.label} cannot be empty`;
              break;
            }
          } catch (error) {
            errors[field.name] = error.message;
            break;
          }
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };

  return (
    <div className="step-form">
      <h2 className="step-form__title">{title}</h2>

      {/* Custom children content (for Step 4) */}
      {children ? (
        <div className="step-form__content">{children}</div>
      ) : (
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
                  error={validationErrors[field.name]}
                />
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Custom actions or default actions */}
      {customActions || (
        <div className="step-form__actions">
          <div className="step-form__actions-left">
            {!isFirstStep && (
              <Button onClick={onBack} size="large">
                Back
              </Button>
            )}
          </div>

          <div className="step-form__actions-right">
            {!hideClearButton && (
              <Button
                onClick={handleClear}
                size="large"
                style={{ marginRight: 16 }}
              >
                Clear
              </Button>
            )}

            <Button
              type="primary"
              onClick={handleNext}
              size="large"
              disabled={isLoading}
              loading={isLoading}
              className="step-form__next-btn"
            >
              {nextButtonText ||
                (isLastStep
                  ? "Go to Dashboard"
                  : `Go to Step ${parseInt(title.split(" ")[1]) + 1}`)}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StepForm;
