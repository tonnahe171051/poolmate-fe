import React from "react";
import ReactCountryFlag from "react-country-flag";
import { Tooltip } from "antd";
import { getCountryByCode } from "../../constants/countries";

const CountryFlag = ({
  countryCode,
  size = "medium",
  showTooltip = true,
  style = {},
}) => {
  if (!countryCode) return null;

  const country = getCountryByCode(countryCode);

  // Size mapping
  const sizeMap = {
    small: "1em",
    medium: "1.5em",
    large: "2em",
  };

  const flagSize = sizeMap[size] || size;

  const flag = (
    <ReactCountryFlag
      countryCode={countryCode}
      svg
      style={{
        width: flagSize,
        height: flagSize,
        borderRadius: "2px",
        objectFit: "cover",
        ...style,
      }}
      title={country?.name || countryCode}
    />
  );

  if (showTooltip && country) {
    return <Tooltip title={country.name}>{flag}</Tooltip>;
  }

  return flag;
};

export default CountryFlag;
