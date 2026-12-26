import { weekName } from "../../utils/weeks";

// Weekly projects and milestone work come from two lists with different field
// names. The gallery shows both, so both become the same kind of project here.

const tagNames = { web: "Web", mobile: "Mobile", uiux: "UI/UX" };

const teamOf = (user) => ({
  team: user?.displayName || user?.username || "Unknown team",
  username: user?.username || "",
});

export const fromWeekly = (submission) => {
  const week = submission.week_id;
  const tags = (submission.tags || []).map((tag) => tagNames[tag] || tag);
  return {
    ...teamOf(submission.user_id),
    id: submission._id,
    weekId: week?._id || "",
    groupId: week?._id || "none",
    groupOrder: week?.week_number ?? -1,
    groupTitle: week?.title || "",
    groupNote: week ? weekName(week) : "Other projects",
    text: submission.description || "",
    tags,
    kinds: tags,
    repoUrl: submission.github_repo_url,
    liveUrl: submission.github_live_demo_url,
    picture: submission.screenshotUrl,
  };
};

export const fromMilestone = (submission) => {
  const { categoryId: topic, levelId: level, challengeId } = submission;
  return {
    ...teamOf(submission.userId),
    id: submission._id,
    weekId: "",
    groupId: challengeId?._id || "none",
    groupOrder: 0,
    groupTitle: challengeId?.title || "",
    groupNote:
      [
        [topic?.name, level && `level ${level.levelNumber}`]
          .filter(Boolean)
          .join(", "),
        challengeId?.title,
      ]
        .filter(Boolean)
        .join(": ") || "Other milestones",
    text: submission.notes || "",
    tags: [],
    kinds: topic?.name ? [topic.name] : [],
    repoUrl: submission.repoUrl,
    liveUrl: submission.demoUrl,
    picture: "",
  };
};

export const matches = (project, { search, week, kind }) => {
  const text = [
    project.team,
    project.username,
    project.text,
    project.groupTitle,
  ];
  return (
    text.join("\n").toLowerCase().includes(search.trim().toLowerCase()) &&
    (week === "all" || project.weekId === week) &&
    (kind === "all" || project.kinds.includes(kind))
  );
};

// Newest week first. Inside a group the order from the server stays.
export const inGroupOrder = (projects) => {
  const groups = new Map();
  projects.forEach((project) => {
    const group = groups.get(project.groupId) || [];
    groups.set(project.groupId, [...group, project]);
  });
  return [...groups.values()]
    .sort((a, b) => b[0].groupOrder - a[0].groupOrder)
    .flat();
};
