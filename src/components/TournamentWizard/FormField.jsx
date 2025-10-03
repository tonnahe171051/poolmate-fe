import React from "react";
import {
  Input,
  Select,
  DatePicker,
  Radio,
  Switch,
  Button,
  InputNumber,
  AutoComplete,
} from "antd";

import dayjs from "dayjs";

const FormField = ({ field, value, onChange, className, error }) => {
  const {
    type,
    label,
    placeholder,
    options,
    rules,
    buttonText,
    buttonIcon,
    buttonProps,
    onSearch,
    dataSource,
    showTime,
    format,
    ...fieldProps
  } = field;

  const handleChange = (val) => {
    onChange(field.name, val);
  };

  const handleButtonClick = () => {
    if (onChange) {
      onChange(field.name, "clicked");
    }
  };

  // Normalize value for DatePicker which expects a dayjs instance
  const normalizeDateValue = (val) => {
    if (val === undefined || val === null || val === "") return null;
    // If already a dayjs instance, keep it
    if (dayjs.isDayjs && dayjs.isDayjs(val)) return val;
    // Support native Date or string/number (ISO or timestamp)
    const d = dayjs(val);
    return d.isValid() ? d : null;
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

      case "autocomplete":
        return (
          <AutoComplete
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onSearch={onSearch}
            onSelect={field.onSelect} // Add onSelect handler
            dataSource={dataSource}
            style={{ width: "100%" }}
            {...fieldProps}
          >
            {dataSource?.map((option) => (
              <AutoComplete.Option
                key={option.value || option.id}
                value={option.value || option.name}
                title={option.title || option.name}
              >
                <div>{option.label || option.name}</div>
                {option.address && (
                  <div style={{ fontSize: "12px", color: "#666" }}>
                    {option.address}, {option.city}, {option.country}
                  </div>
                )}
              </AutoComplete.Option>
            ))}
          </AutoComplete>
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
      case "datetime":
        return (
          <DatePicker
            placeholder={placeholder}
            value={normalizeDateValue(value)}
            onChange={(date) =>
              handleChange(date ? date.toDate().toISOString() : null)
            }
            style={{ width: "100%" }}
            showTime={showTime || type === "datetime"}
            format={
              format ||
              (type === "datetime" ? "YYYY-MM-DD HH:mm" : "YYYY-MM-DD")
            }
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
    <div
      className={`form-field ${className || ""} ${
        error ? "form-field--error" : ""
      }`}
      style={field.style}
    >
      {label && <label className="form-field__label">{label}</label>}
      <div className="form-field__input">{renderField()}</div>
      {error && <div className="form-field__error">{error}</div>}
    </div>
  );
};

export default FormField;
