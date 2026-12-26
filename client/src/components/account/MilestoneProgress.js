import React from "react";
import { useDispatch } from "react-redux";
import { Button, Loading, Notice } from "../ui";
import { fetchMilestoneOverview } from "../../redux/thunks/milestonesThunks";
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

const Topic = ({ topic }) => {
  const { categoryId, name, total, sent, approved, next } = topic;

  return (
    <li className="grid gap-x-8 gap-y-3 border-b border-line py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <h3 className="font-normal">{name}</h3>
        <div
          aria-hidden="true"
          className="relative my-2 h-2 overflow-hidden rounded-full bg-line"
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
        <p>
          {sent} of {total} submitted{reviewed(topic)}
        </p>
        {next && (
          <p className="text-muted">
            Next: level {next.levelNumber}, {next.title}
          </p>
        )}
      </div>
      {next && (
        <Button
          to={`/milestones?topic=${categoryId}&level=${next.levelId}&challenge=${next.challengeId}`}
          variant="secondary"
          className="justify-self-start"
        >
          Continue<span className="sr-only"> with {name}</span>
        </Button>
      )}
    </li>
  );
};

const Progress = ({ topics }) => {
  const started = topics.filter(({ sent }) => sent > 0);

  if (!started.length) {
    return (
      <div className="mt-2 space-y-4">
        <p>Learn one topic step by step.</p>
        <Button to="/milestones" variant="secondary">
          Pick a topic
        </Button>
      </div>
    );
  }
  return (
    <ul className="mt-3 border-t border-line">
      {started.map((topic) => (
        <Topic key={topic.categoryId} topic={topic} />
      ))}
    </ul>
  );
};

const MilestoneProgress = () => {
  const dispatch = useDispatch();
  const { status, data, retry } = useLoad(() =>
    dispatch(fetchMilestoneOverview()).unwrap(),
  );
  if (status === "ready" && !data?.length) return null;

  return (
    <section aria-labelledby="milestone-progress">
      <h2 id="milestone-progress" className="text-xl font-light">
        Your milestones
      </h2>
      {status === "loading" && (
        <Loading
          label="Loading your milestones"
          className="mt-3 min-h-[8rem]"
        />
      )}
      {status === "failed" && (
        <Notice
          tone="bad"
          className="mt-3"
          action={
            <Button variant="secondary" onClick={retry}>
              Try again
            </Button>
          }
        >
          We could not load your milestones.
        </Notice>
      )}
      {status === "ready" && <Progress topics={data} />}
    </section>
  );
};

export default MilestoneProgress;
