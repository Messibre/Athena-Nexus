// Remembers where someone stopped in the milestones, on this device.
// People already have these keys in their browser, so the names must not change.

const keyFor = (userId) => `athena-milestones-resume:${userId || "guest"}`;

export const loadPlace = (userId) => {
  try {
    return JSON.parse(localStorage.getItem(keyFor(userId)));
  } catch {
    return null;
  }
};

export const savePlace = (userId, { categoryId, levelId, challengeId }) => {
  try {
    localStorage.setItem(
      keyFor(userId),
      JSON.stringify({ categoryId, levelId, challengeId }),
    );
  } catch {
    // Without storage the page opens at the first topic next time.
  }
};

// Someone who looked around first and then logged in goes on from the same place.
export const adoptGuestPlace = (userId) => {
  try {
    const guestPlace = localStorage.getItem(keyFor());
    if (!userId || !guestPlace || localStorage.getItem(keyFor(userId))) return;
    localStorage.setItem(keyFor(userId), guestPlace);
    localStorage.removeItem(keyFor());
  } catch {
    // Without storage there is no place to move.
  }
};
