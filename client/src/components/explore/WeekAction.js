import React from "react";
import { Link } from "react-router-dom";
import { Button, Loading, Notice, StatusTag } from "../ui";
import {
  formatDate,
  formatDateTime,
  isPast,
  timeLeft,
} from "../../utils/dates";
import OutLink from "./OutLink";
import ReviewerNotes from "./ReviewerNotes";

const nextStep = {
  pending: "We review it next. The answer appears here.",
  approved: "It is in the gallery now.",
};

const Deadline = ({ week, closed }) => {
  if (closed) return <p>The deadline was {formatDate(week.deadlineDate)}.</p>;
  const deadline = formatDateTime(week.deadlineDate);
  return (
    <p>
      {deadline
        ? `Deadline: ${deadline}`
        : "You can send your project at any time."}
    </p>
  );
};

const changeRule = (deadline) => {
  if (!deadline) return "You can change it at any time.";
  return isPast(deadline)
    ? "The deadline has passed, so you can no longer change it."
    : "You can change it until the deadline.";
};

const YourProject = ({ submission, deadline }) => (
  <div className="space-y-3">
    <h2 className="text-lg font-normal">Your project</h2>
    <StatusTag status={submission.status} />
    {nextStep[submission.status] && <p>{nextStep[submission.status]}</p>}
    <ReviewerNotes>{submission.reviewerNotes}</ReviewerNotes>
    <ul className="space-y-1">
      {submission.github_repo_url && (
        <li>
          <OutLink href={submission.github_repo_url}>Your code</OutLink>
        </li>
      )}
      {submission.github_live_demo_url && (
        <li>
          <OutLink href={submission.github_live_demo_url}>
            Your live site
          </OutLink>
        </li>
      )}
    </ul>
    <p>{changeRule(deadline)}</p>
  </div>
);

const Closed = ({ week, submission }) => (
  <>
    {submission ? (
      <YourProject submission={submission} deadline={week.deadlineDate} />
    ) : (
      <p>You can no longer send a project for this week.</p>
    )}
    <Button to={`/gallery/${week._id}`}>See the projects</Button>
  </>
);

const Guest = () => (
  <>
    <p>You need a team account to send a project.</p>
    <Button to="/login">Log in to submit</Button>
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
    <Notice tone="bad" title="We could not load your project">
      Try again to see if your team already sent one.
    </Notice>
    <div className="flex flex-wrap gap-3">
      <Button onClick={onRetry}>Try again</Button>
      <Button to={submitLink} variant="secondary">
        Open the submit page
      </Button>
    </div>
  </>
);

const Open = ({ week, submitLink, submission }) =>
  submission ? (
    <>
      <YourProject submission={submission} deadline={week.deadlineDate} />
      <Button to={`${submitLink}&edit=${submission._id}`}>
        Edit your submission
      </Button>
    </>
  ) : (
    <>
      <p>
        Your team has not sent a project yet. We review it when you do, and
        approved projects appear in the gallery.
      </p>
      <Button to={submitLink}>Submit your project</Button>
    </>
  );

// The deadline of one week, and the one thing a visitor can do about it.
const WeekAction = ({ week, account, mine, submission }) => {
  const closed = isPast(week.deadlineDate);
  const waiting =
    account.checking || (account.signedIn && mine.status === "loading");
  const submitLink = `/submit?week=${week._id}`;

  const action = () => {
    if (waiting) {
      return <Loading label="Opening your account" className="min-h-[9rem]" />;
    }
    if (account.signedIn && mine.status === "failed") {
      return <Unknown submitLink={submitLink} onRetry={mine.retry} />;
    }
    if (closed) return <Closed week={week} submission={submission} />;
    if (!account.signedIn) return <Guest />;
    return <Open week={week} submitLink={submitLink} submission={submission} />;
  };

  return (
    <div className="space-y-5 border-y border-line py-6 lg:border-b-0">
      <div className="space-y-2">
        <p className="text-2xl font-extralight text-strong">
          {timeLeft(week.deadlineDate)}
        </p>
        <Deadline week={week} closed={closed} />
      </div>
      {action()}
    </div>
  );
};

export default WeekAction;
