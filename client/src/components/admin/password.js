// The same rule as isValidPassword on the server.
const RULE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;

export const PASSWORD_HINT =
  "At least 8 characters, with letters and numbers. These signs work too: @ $ ! % * # ? &";

export const passwordError = (value) =>
  !RULE.test(value) &&
  "Use 8 or more characters, with at least one letter and one number, and no other signs than @ $ ! % * # ? &";
