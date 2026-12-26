import React from "react";
import { Link } from "react-router-dom";
import { Button, Loading, Notice, StatusTag } from "../ui";
import { formatDateTime, isPast, timeLeft } from "../../utils/dates";
import ProjectLinks from "../ProjectLinks";
import ReviewNote from "../ReviewNote";

const YourProject = ({ submission }) => (
  <div className="space-y-2">
    <h2 className="text-lg font-normal">Your project</h2>
    <StatusTag status={submission.status} />
    {submission.reviewerNotes && <ReviewNote note={submission.reviewerNotes} />}
    <ProjectLinks
      repoUrl={submission.github_repo_url}
      liveUrl={submission.github_live_demo_url}
    />
  </div>
);

const Guest = () => (
  <>
    <Button to="/login" className="w-full">
      Log in to submit
    </Button>
    <p>
      No team yet?{" "}
      <Link to="/signup" className="link">
        Register your team
      </Link>
    </p>
  </>
);

const Unknown = ({ submitLink, onRetry }) => (
  <>
    <Notice tone="bad" title="We could not load your project" />
    <div className="flex flex-wrap gap-3">
      <Button onClick={onRetry}>Try again</Button>
      <Button to={submitLink} variant="secondary">
        Submit project
      </Button>
    </div>
  </>
);

// The deadline of one week, and the one thing a visitor can do about it.
const WeekAction = ({ week, account, mine, submission }) => {
  const closed = isPast(week.deadlineDate);
  const deadline = formatDateTime(week.deadlineDate);
  const waiting =
    account.checking || (account.signedIn && mine.status === "loading");
  const submitLink = `/submit?week=${week._id}`;

  const action = () => {
    if (waiting) {
      return <Loading label="Opening your account" className="min-h-[5rem]" />;
    }
    if (account.signedIn && mine.status === "failed") {
      return <Unknown submitLink={submitLink} onRetry={mine.retry} />;
    }
    if (closed) {
      return (
        <>
          {submission && <YourProject submission={submission} />}
          <Button
            to={`/gallery/${week._id}`}
            variant="secondary"
            className="w-full"
          >
            View projects in gallery
          </Button>
        </>
      );
    }
    if (!account.signedIn) return <Guest />;
    return submission ? (
      <>
        <YourProject submission={submission} />
        <Button
          to={`${submitLink}&edit=${submission._id}`}
          variant="secondary"
          className="w-full"
        >
          Edit project
        </Button>
      </>
    ) : (
      <Button to={submitLink} className="w-full">
        Submit project
      </Button>
    );
  };

  return (
    <div className="panel space-y-4">
      <div>
        <p className="text-xl font-light text-strong">
          {timeLeft(week.deadlineDate)}
        </p>
        {deadline && <p>Deadline: {deadline}</p>}
      </div>
      {action()}
    </div>
  );
};

export default WeekAction;
