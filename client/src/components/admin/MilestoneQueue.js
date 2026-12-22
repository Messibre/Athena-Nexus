import React, { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectAdminMilestoneSubmissions } from "../../redux/selectors/adminSelectors";
import { updateAdminMilestoneSubmissionStatus } from "../../redux/thunks/adminThunks";
import { idOf, levelName, teamName } from "./records";
import ReviewQueue from "./ReviewQueue";

const toItem = (sub) => ({
  id: sub._id,
  status: sub.status || "pending",
  team: teamName(sub.userId),
  username: sub.userId?.username,
  place: [
    sub.challengeId?.title || "Challenge no longer exists",
    sub.categoryId?.name,
    sub.levelId && levelName(sub.levelId),
  ]
    .filter(Boolean)
    .join(", "),
  group: idOf(sub.categoryId),
  sentAt: sub.createdAt,
  changedAt: sub.updatedAt,
  description: sub.notes,
  repoUrl: sub.repoUrl,
  liveUrl: sub.demoUrl,
  note: sub.reviewerNotes || "",
});

const categoriesOf = (submissions) =>
  [
    ...new Map(
      submissions
        .filter((sub) => sub.categoryId?._id)
        .map((sub) => [sub.categoryId._id, sub.categoryId.name]),
    ),
  ].map(([id, name]) => ({ id, name }));

const MilestoneQueue = () => {
  const dispatch = useDispatch();
  const submissions = useSelector(selectAdminMilestoneSubmissions);
  const items = useMemo(() => submissions.map(toItem), [submissions]);
  const categories = useMemo(() => categoriesOf(submissions), [submissions]);

  return (
    <ReviewQueue
      title="Milestone submissions"
      items={items}
      groupLabel="Category"
      groups={categories}
      notice={
        <p className="mb-6 max-w-text">
          When a team changes work that is not approved, it stays under “Not
          approved”. The latest change is at the top there.
        </p>
      }
      onReview={(id, payload) =>
        dispatch(updateAdminMilestoneSubmissionStatus({ id, payload })).unwrap()
      }
    />
  );
};

export default MilestoneQueue;
