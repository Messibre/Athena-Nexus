import { draftKey, loadDraft, saveDraft } from "../../utils/drafts";

// One text per team and week, for a new project and for changes to a sent one.
export const projectDraftKey = (userId, weekId) =>
  draftKey(userId, `submit:${weekId}`);

export const loadProjectDraft = (key) => {
  const draft = loadDraft(key);
  return (
    draft && {
      savedAt: draft.savedAt,
      values: {
        repo: String(draft.repo || ""),
        demo: String(draft.demo || ""),
        description: String(draft.description || ""),
        tags: Array.isArray(draft.tags) ? draft.tags : [],
      },
    }
  );
};

export const saveProjectDraft = (key, values) =>
  saveDraft(key, { ...values, savedAt: Date.now() });
