import React, { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectAdminSubmissions } from "../../redux/selectors/adminSelectors";
import {
  fetchAdminSubmissions,
  updateAdminSubmissionStatus,
} from "../../redux/thunks/adminThunks";
import { Button, Notice } from "../ui";
import { errorText, idOf, teamName } from "./records";
import ReviewQueue from "./ReviewQueue";
import { downloadCsv, submissionsCsv } from "./submissionsCsv";
import { weekName } from "../../utils/weeks";

const tagNames = { web: "Web", mobile: "Mobile", uiux: "UI/UX" };

const toItem = (sub) => ({
  id: sub._id,
  status: sub.status || "pending",
  team: teamName(sub.user_id),
  username: sub.user_id?.username,
  place: weekName(sub.week_id),
  group: idOf(sub.week_id),
  sentAt: sub.created_at,
  description: sub.description,
  repoUrl: sub.github_repo_url,
  liveUrl: sub.github_live_demo_url,
  note: sub.reviewerNotes || "",
  imageUrl: sub.screenshotUrl,
  tags: (sub.tags || []).map((tag) => tagNames[tag] || tag).join(", "),
});

const weeksOf = (submissions) => {
  const weeks = new Map(
    submissions
      .filter((sub) => sub.week_id?._id)
      .map((sub) => [sub.week_id._id, sub.week_id]),
  );
  return [...weeks.values()]
    .sort((a, b) => b.week_number - a.week_number)
    .map((week) => ({ id: week._id, name: weekName(week) }));
};

const WeeklyQueue = () => {
  const dispatch = useDispatch();
  const submissions = useSelector(selectAdminSubmissions);
  const items = useMemo(() => submissions.map(toItem), [submissions]);
  const weeks = useMemo(() => weeksOf(submissions), [submissions]);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const exportCsv = async () => {
    setExporting(true);
    setExportError("");
    try {
      const latest = await dispatch(fetchAdminSubmissions()).unwrap();
      downloadCsv("submissions.csv", submissionsCsv(latest));
    } catch (error) {
      setExportError(errorText(error));
    }
    setExporting(false);
  };

  return (
    <ReviewQueue
      title="Weekly submissions"
      items={items}
      groupLabel="Week"
      groups={weeks}
      noteHint="Shown on the team's dashboard."
      onReview={(id, payload) =>
        dispatch(updateAdminSubmissionStatus({ id, payload })).unwrap()
      }
      actions={
        <Button
          variant="secondary"
          onClick={exportCsv}
          busy={exporting}
          busyLabel="Preparing the file"
        >
          Export CSV
        </Button>
      }
      notice={
        exportError && (
          <Notice tone="bad" title="The file was not made" className="mb-6">
            {exportError} Please try again.
          </Notice>
        )
      }
    />
  );
};

export default WeeklyQueue;
