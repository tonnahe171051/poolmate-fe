import React from "react";
import {
  Input,
  Select,
  DatePicker,
  Radio,
  Switch,
  Button,
  InputNumber,
} from "antd";

const FormField = ({ field, value, onChange, className }) => {
  const {
    type,
    label,
    placeholder,
    options,
    rules,
    buttonText,
    buttonIcon,
    buttonProps,
    ...fieldProps
  } = field;

  const handleChange = (val) => {
    onChange(field.name, val);
  };

  const handleButtonClick = () => {
    // Handle button click - you can customize this
    console.log(`${buttonText} clicked`);
    // You can call onChange here if needed
    if (onChange) {
      onChange(field.name, "clicked");
    }
  };

  const renderField = () => {
    switch (type) {
      case "input":
        return (
          <Input
            placeholder={placeholder}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            {...fieldProps}
          />
        );

      case "textarea":
        return (
          <Input.TextArea
            placeholder={placeholder}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            rows={3}
            {...fieldProps}
          />
        );

      case "select":
        return (
          <Select
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            style={{ width: "100%" }}
            {...fieldProps}
          >
            {options?.map((option) => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        );

      case "date":
        return (
          <DatePicker
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            style={{ width: "100%" }}
            {...fieldProps}
          />
        );

      case "radio":
        return (
          <Radio.Group
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            {...fieldProps}
          >
            {options?.map((option) => (
              <Radio key={option.value} value={option.value}>
                {option.label}
              </Radio>
            ))}
          </Radio.Group>
        );

      case "switch":
        return (
          <Switch checked={value} onChange={handleChange} {...fieldProps} />
        );

      case "number":
        return (
          <InputNumber
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            style={{ width: "100%" }}
            {...fieldProps}
          />
        );

      case "button":
        return (
          <Button
            icon={buttonIcon}
            onClick={handleButtonClick}
            {...buttonProps}
            {...fieldProps}
          >
            {buttonText}
          </Button>
        );

      case "custom":
        return field.render ? field.render() : null;

      default:
        return null;
    }
  };

  return (
    <div className={`form-field ${className || ""}`}>
      {label && <label className="form-field__label">{label}</label>}
      <div className="form-field__input">{renderField()}</div>
    </div>
  );
};

export default FormField;
