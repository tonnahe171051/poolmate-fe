import React from "react";
import { passwordRequirements } from "../../../utils/validation/regex";

const PasswordRequirements = ({ title = "Password requirements:" }) => {
  return (
    <div style={{ marginBottom: "16px", color: "#666", fontSize: "12px" }}>
      <strong>{title}</strong>
      <ul style={{ margin: "4px 0", paddingLeft: "16px" }}>
        {passwordRequirements.map((requirement, index) => (
          <li key={index}>{requirement}</li>
        ))}
      </ul>
    </div>
  );
};

export default PasswordRequirements;
