// Keeps typed text on this device until it is sent.
// Keys look like "athena-draft:<userId>:<form>", so teams on one computer never mix.

const PREFIX = "athena-draft";

export const draftKey = (userId, form) =>
  `${PREFIX}:${userId || "guest"}:${form}`;

export const loadDraft = (key) => {
  try {
    const draft = JSON.parse(localStorage.getItem(key));
    return draft && typeof draft === "object" ? draft : null;
  } catch {
    return null;
  }
};

export const saveDraft = (key, values) => {
  try {
    localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Storage is full or blocked. The form still works without a draft.
  }
};

export const clearDraft = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing to clear when storage is blocked.
  }
};
