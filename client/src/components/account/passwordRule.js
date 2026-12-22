// The same rule as isValidPassword on the server.
const ALLOWED = /[A-Za-z\d@$!%*#?&]/;

export const passwordHint =
  "At least 8 characters, with a letter and a number. You can also use these symbols: @ $ ! % * # ? &";

export const passwordError = (password) => {
  if (!password) return "Type a password.";

  const notAllowed = [...password].find((character) => !ALLOWED.test(character));
  if (notAllowed) {
    return /\s/.test(notAllowed)
      ? "A password can't have spaces."
      : `You can't use ${notAllowed} here. These symbols work: @ $ ! % * # ? &`;
  }
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(password)) return "Add at least one letter.";
  if (!/\d/.test(password)) return "Add at least one number.";
  return "";
};
