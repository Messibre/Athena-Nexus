// The server's answers, in words that say what to do next.
const messages = {
  "Submission deadline has passed":
    "The deadline has just passed, so we could not take your project.",
  "Cannot update submission after deadline":
    "The deadline has just passed, so your project can't be changed now.",
  "Week not found": "This week does not exist any more. Your text is still here.",
  "Submission not found":
    "We could not find this project. It may have been removed. Your text is still here.",
  "Not authorized to update this submission":
    "This project belongs to another team, so you can't change it.",
  "Invalid live demo URL":
    "The address of the live page does not work. Start it with https://",
  Unauthorized: "Please log in again. Your text is saved on this device.",
};

export const alreadySent = (reason) => /already submitted/i.test(reason);

export const submitMessage = (reason) => {
  if (alreadySent(reason)) {
    return "Your team already sent a project for this week. Open it from your dashboard to change it. Your text is saved on this device and will be there.";
  }
  return (
    messages[reason] ||
    "We could not send your project. Your text is still here. Check your connection and try again."
  );
};
