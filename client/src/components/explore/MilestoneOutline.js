import React from "react";
import { ChevronDown, ChevronRight, Lock } from "lucide-react";
import { Button, Loading, Notice, StatusTag } from "../ui";

const ChallengeRow = ({ number, challenge, status, shown, onOpen }) => (
  <li>
    <button
      type="button"
      onClick={onOpen}
      aria-current={shown || undefined}
      className={`flex min-h-touch w-full items-center gap-3 rounded px-3 py-2 text-left transition-colors hover:bg-raised ${shown ? "bg-raised" : ""}`}
    >
      <span
        className={`w-5 shrink-0 tabular-nums ${shown ? "text-accent" : "text-muted"}`}
      >
        {number}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block ${shown ? "text-accent" : "text-strong"}`}>
          {challenge.title || "No title yet"}
        </span>
        {status && status !== "locked" && status !== "next" && (
          <StatusTag status={status} />
        )}
      </span>
      {status === "locked" && (
        <>
          <Lock
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
            className="shrink-0 text-muted"
          />
          <span className="sr-only">Not open yet</span>
        </>
      )}
    </button>
  </li>
);

const OpenLevel = ({ load, steps, shown, onOpen }) => {
  if (!steps.length && load.status === "loading") {
    return <Loading label="Loading challenges" className="min-h-[8rem] px-3" />;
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
    return <p>No challenges in this level yet.</p>;
  }

  return (
    <ol>
      {steps.map(({ challenge, status }, index) => (
        <ChallengeRow
          key={challenge._id}
          number={index + 1}
          challenge={challenge}
          status={status}
          shown={challenge._id === shown?.challenge._id}
          onOpen={() => onOpen(challenge._id)}
        />
      ))}
    </ol>
  );
};

// All levels of one topic. The open level lists its challenges.
const MilestoneOutline = ({ levels, openLevelId, onOpenLevel, ...open }) => (
  <ol className="border-b border-line">
    {levels.map((level) => {
      const isOpen = level._id === openLevelId;
      const Chevron = isOpen ? ChevronDown : ChevronRight;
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
              className={`flex min-h-touch w-full items-center gap-3 px-3 py-3 text-left text-lg transition-colors hover:text-strong ${isOpen ? "cursor-default text-strong" : "text-ink"}`}
            >
              <span className="min-w-0 flex-1">
                Level {level.levelNumber}
                {level.title && `: ${level.title}`}
              </span>
              <Chevron
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
                className="shrink-0 text-muted"
              />
            </button>
          </h2>
          {isOpen && (
            <div id={panelId} className="pb-3">
              <OpenLevel {...open} />
            </div>
          )}
        </li>
      );
    })}
  </ol>
);

export default MilestoneOutline;
