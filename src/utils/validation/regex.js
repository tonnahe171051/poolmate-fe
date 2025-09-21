// Password validation regex
export const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// Email validation regex (bổ sung cho Ant Design)
export const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Username validation regex (chỉ cho phép chữ, số, underscore, dash)
export const usernameRegex = /^[a-zA-Z0-9_-]{3,20}$/;

// Phone number validation regex (format: +84xxxxxxxxx hoặc 0xxxxxxxxx)
export const phoneRegex = /^(\+84|0)[0-9]{9,10}$/;

// Password validation messages
export const passwordValidationMessage =
  "Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character (@$!%*?&)!";

export const usernameValidationMessage =
  "Username can only contain letters, numbers, underscores, and dashes (3-20 characters)!";

// Password requirements for display
export const passwordRequirements = [
  "At least 8 characters long",
  "At least one lowercase letter (a-z)",
  "At least one uppercase letter (A-Z)",
  "At least one number (0-9)",
  "At least one special character (@$!%*?&)",
];

// Username requirements for display
export const usernameRequirements = [
  "3-20 characters long",
  "Only letters, numbers, underscores (_), and dashes (-)",
  "No spaces or special characters",
];
