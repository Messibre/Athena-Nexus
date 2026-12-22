import React from "react";
import { Button, Dots, Loading, Notice, StatusTag } from "../ui";

const marks = {
  next: { label: "Next", tone: "text-strong" },
  locked: { label: "Not open yet", tone: "text-muted" },
};

const ChallengeRow = ({ challenge, status, shown, onOpen }) => (
  <li className="border-t border-line">
    <button
      type="button"
      onClick={onOpen}
      aria-current={shown || undefined}
      className="block w-full py-3 text-left"
    >
      <span
        className={`block text-strong ${shown ? "underline decoration-1 underline-offset-4" : ""}`}
      >
        {challenge.title || "No title yet"}
      </span>
      {status && (
        <StatusTag status={status} {...marks[status]} className="mt-1" />
      )}
    </button>
  </li>
);

const OpenLevel = ({ load, steps, shown, onOpen }) => {
  if (!steps.length && load.status === "loading") {
    return <Loading label="Loading challenges" className="min-h-[8rem]" />;
  }
  if (!steps.length && load.status === "failed") {
    return (
      <Notice
        tone="bad"
        title="We could not load this level"
        action={
          <Button variant="secondary" onClick={load.retry}>
            Try again
          </Button>
        }
      />
    );
  }
  if (!steps.length) {
    return <p>There are no challenges in this level yet.</p>;
  }

  const sentCount = steps.filter(({ submission }) => submission).length;
  return (
    <>
      {steps[0].status && (
        <p className="mb-4 flex flex-wrap items-center gap-3 text-strong">
          <Dots filled={sentCount} total={steps.length} />
          {sentCount} of {steps.length} sent
        </p>
      )}
      <ol>
        {steps.map(({ challenge, status }) => (
          <ChallengeRow
            key={challenge._id}
            challenge={challenge}
            status={status}
            shown={challenge._id === shown?.challenge._id}
            onOpen={() => onOpen(challenge._id)}
          />
        ))}
      </ol>
    </>
  );
};

// All levels of one topic. The open level lists its challenges.
const MilestoneOutline = ({ levels, openLevelId, onOpenLevel, ...open }) => (
  <ol className="border-b border-line">
    {levels.map((level) => {
      const isOpen = level._id === openLevelId;
      const panelId = `level-${level._id}`;
      return (
        <li key={level._id} className="border-t border-line">
          <h2>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-disabled={isOpen || undefined}
              aria-controls={isOpen ? panelId : undefined}
              onClick={() => !isOpen && onOpenLevel(level._id)}
              className={`flex min-h-touch w-full flex-wrap items-baseline gap-x-3 py-4 text-left text-lg transition-colors hover:text-strong ${isOpen ? "cursor-default text-strong" : "text-ink"}`}
            >
              <span className="text-base text-muted">
                Level {level.levelNumber}
              </span>
              <span className="min-w-0">{level.title}</span>
            </button>
          </h2>
          {isOpen && (
            <div id={panelId} className="pb-4">
              <OpenLevel {...open} />
            </div>
          )}
        </li>
      );
    })}
  </ol>
);

export default MilestoneOutline;
