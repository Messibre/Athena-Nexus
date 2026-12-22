// The login cookies are hidden from the page. This note says that this browser
// logged in before, so guests never cost the API an extra request.
const SESSION_KEY = "athena-session";

export const rememberSession = () => {
  try {
    localStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Without storage people only have to log in more often.
  }
};

export const forgetSession = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing was stored.
  }
};

export const hadSession = () => {
  try {
    return localStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
};
