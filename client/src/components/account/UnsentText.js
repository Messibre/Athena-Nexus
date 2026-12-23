import React from "react";
import { loadProjectDraft, projectDraftKey } from "./projectDraft";

// The week closed before the team sent this. They can still copy their text.
const UnsentText = ({ userId, weekId }) => {
  const draft = loadProjectDraft(projectDraftKey(userId, weekId));
  if (!draft) return null;
  const { repo, demo, description } = draft.values;

  return (
    <section
      aria-labelledby="unsent-text"
      className="mt-10 max-w-text border-t border-line pt-6"
    >
      <h2 id="unsent-text" className="text-xl font-light">
        Your text for this week
      </h2>
      <p className="mt-2 text-muted">
        You typed this but it was not sent. You can copy it here.
      </p>
      {[repo, demo, description].filter(Boolean).map((text) => (
        <p key={text} className="mt-3 whitespace-pre-line">
          {text}
        </p>
      ))}
    </section>
  );
};

export default UnsentText;
