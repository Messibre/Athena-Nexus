// The API sends a week or a user as an object, as an id only, or as null.
const idOf = (value) => value?._id || value?.id || value || "";

export const userIdOf = (user) => idOf(user);
export const weekIdOf = (project) => idOf(project?.week_id);
export const isOwnProject = (project, user) =>
  Boolean(user) && idOf(project?.user_id) === idOf(user);

export const weekName = (week) => {
  if (!week?.week_number) return week?.title || "Unknown week";
  return week.title
    ? `Week ${week.week_number}: ${week.title}`
    : `Week ${week.week_number}`;
};

export const submitPath = (weekId) => `/submit?week=${weekId}`;
export const editPath = (weekId, projectId) =>
  `/submit?week=${weekId}&edit=${projectId}`;
