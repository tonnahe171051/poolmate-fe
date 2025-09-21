import {
  passwordRegex,
  usernameRegex,
  passwordValidationMessage,
  usernameValidationMessage,
} from "./regex";

// Email validation rules
export const emailRules = [
  { required: true, message: "Please input your email!" },
  { type: "email", message: "Please enter a valid email!" },
];

// Username validation rules
export const usernameRules = [
  { required: true, message: "Please input your username!" },
  { min: 3, message: "Username must be at least 3 characters long!" },
  { max: 20, message: "Username must not exceed 20 characters!" },
  {
    pattern: usernameRegex,
    message: usernameValidationMessage,
  },
];

// Password validation rules
export const passwordRules = [
  { required: true, message: "Please input your password!" },
  { min: 8, message: "Password must be at least 8 characters long!" },
  {
    pattern: passwordRegex,
    message: passwordValidationMessage,
  },
];

// Confirm password validation rules
export const confirmPasswordRules = (passwordFieldName = "password") => [
  { required: true, message: "Please confirm your password!" },
  ({ getFieldValue }) => ({
    validator(_, value) {
      if (!value || getFieldValue(passwordFieldName) === value) {
        return Promise.resolve();
      }
      return Promise.reject(
        new Error("The two passwords that you entered do not match!")
      );
    },
  }),
];

// Current password validation rules (cho change password)
export const currentPasswordRules = [
  { required: true, message: "Please enter your current password!" },
];
