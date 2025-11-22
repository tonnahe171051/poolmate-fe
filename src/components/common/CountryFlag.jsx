import React from "react";
import ReactCountryFlag from "react-country-flag";
import { getCountryByCode, getCountryByName } from "../../constants/countries";

const CountryFlag = ({
  countryCode,
  size = "medium",
  showTooltip = true,
  style = {},
}) => {
  if (!countryCode) return null;

  // Try to get country by code first, if not found, try by name
  let country = getCountryByCode(countryCode);
  let actualCode = countryCode;
  
  // If not found, assume it's a country name and convert to code
  if (!country) {
    country = getCountryByName(countryCode);
    if (country) {
      actualCode = country.code;
    }
  }

  // If still not found, return null
  if (!actualCode || actualCode.length > 2) {
    console.warn(`Invalid country code/name: ${countryCode}`);
    return null;
  }

  // Size mapping
  const sizeMap = {
    small: "1em",
    medium: "1.5em",
    large: "2em",
  };

  const flagSize = sizeMap[size] || size;

  // Always return flag without Tooltip to avoid StrictMode warning
  return (
    <ReactCountryFlag
      countryCode={actualCode}
      svg
      style={{
        width: flagSize,
        height: flagSize,
        borderRadius: "2px",
        objectFit: "cover",
        verticalAlign: "middle",
        ...style,
      }}
      title={showTooltip && country ? country.name : actualCode}
    />
  );
};

export default CountryFlag;
