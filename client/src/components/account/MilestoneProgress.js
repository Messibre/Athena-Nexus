import React from "react";
import { useDispatch } from "react-redux";
import { Button, Loading, Notice } from "../ui";
import { fetchMilestoneOverview } from "../../redux/thunks/milestonesThunks";
import { savePlace } from "../explore/milestonePlace";
import { useLoad } from "./useLoad";

const width = (part, total) => ({ width: `${(part / total) * 100}%` });

const reviewed = ({ sent, approved, rejected }) =>
  [
    [approved, "approved"],
    [sent - approved - rejected, "waiting for review"],
    [rejected, "not approved"],
  ]
    .filter(([count]) => count > 0)
    .map(([count, label]) => `, ${count} ${label}`)
    .join("");

const Topic = ({ topic, userId }) => {
  const { name, total, sent, approved, next } = topic;
  const rememberNext = () =>
    next &&
    savePlace(userId, {
      categoryId: topic.categoryId,
      levelId: next.levelId,
      challengeId: next.challengeId,
    });

  return (
    <li className="grid gap-x-8 gap-y-3 border-b border-line py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <h3 className="text-lg font-normal">{name}</h3>
        <div
          aria-hidden="true"
          className="relative mt-3 h-2 max-w-text overflow-hidden rounded-full bg-line"
        >
          <span
            className="absolute inset-y-0 left-0 bg-accent opacity-50"
            style={width(sent, total)}
          />
          <span
            className="absolute inset-y-0 left-0 bg-accent"
            style={width(approved, total)}
          />
        </div>
        <p className="mt-2">
          <strong>
            {sent} of {total} sent
          </strong>
          {reviewed(topic)}
        </p>
        <p className="text-muted">
          {next
            ? `Next is level ${next.levelNumber}, ${next.title}`
            : "You sent every challenge in this topic."}
        </p>
      </div>
      {next && (
        <Button
          to="/milestones"
          variant="secondary"
          onClick={rememberNext}
          className="justify-self-start"
        >
          Continue<span className="sr-only"> with {name}</span>
        </Button>
      )}
    </li>
  );
};

const Progress = ({ topics, userId }) => {
  const started = topics.filter(({ sent }) => sent > 0);
  const others = topics.filter(({ sent }) => sent === 0);
  const names = others.map(({ name }) => name).join(", ");

  if (!started.length) {
    return (
      <>
        <p className="mt-3 max-w-text">
          Learn one topic step by step, next to the weekly challenge. You can
          start with any of these: {names}.
        </p>
        <Button to="/milestones" variant="secondary" className="mt-5">
          Pick a topic
        </Button>
      </>
    );
  }

  return (
    <>
      <ul className="mt-4 border-t border-line">
        {started.map((topic) => (
          <Topic key={topic.categoryId} topic={topic} userId={userId} />
        ))}
      </ul>
      {names && <p className="mt-3 text-muted">Not started yet: {names}</p>}
    </>
  );
};

const MilestoneProgress = ({ userId }) => {
  const dispatch = useDispatch();
  const { status, data, retry } = useLoad(() =>
    dispatch(fetchMilestoneOverview()).unwrap(),
  );
  if (status === "ready" && !data?.length) return null;

  return (
    <section aria-labelledby="milestone-progress" className="mt-16">
      <h2 id="milestone-progress" className="text-2xl font-extralight">
        Your milestones
      </h2>
      {status === "loading" && (
        <Loading label="Loading your milestones" className="min-h-[10rem]" />
      )}
      {status === "failed" && (
        <Notice
          tone="bad"
          className="mt-4"
          action={
            <Button variant="secondary" onClick={retry}>
              Try again
            </Button>
          }
        >
          We could not load your milestones. Your work is safe.
        </Notice>
      )}
      {status === "ready" && <Progress topics={data} userId={userId} />}
    </section>
  );
};

export default MilestoneProgress;
