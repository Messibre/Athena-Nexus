// The browser can block storage or run out of space. The app has to work anyway.

export const readItem = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeItem = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The value is only a convenience, so nothing else happens.
  }
};
