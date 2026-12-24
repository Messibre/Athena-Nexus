import React from "react";
import { StatusTag } from "../ui";
import { formatDate, isPast, timeLeft } from "../../utils/dates";

const when = ({ deadlineDate }) =>
  isPast(deadlineDate)
    ? `Closed ${formatDate(deadlineDate)}`
    : timeLeft(deadlineDate);

// The open week has a bar at its side, like the open challenge in the milestones.
const row = (shown) =>
  `border-l-[3px] pl-4 pr-3 ${shown ? "border-accent bg-raised" : "border-transparent"}`;

const WeekList = ({ weeks, shownId, submissionFor, onShow }) => (
  <section
    aria-labelledby="all-weeks"
    className="mt-20 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-24"
  >
    <h2 id="all-weeks" className="text-2xl font-extralight">
      All weeks
    </h2>
    <ul className="mt-5 border-t border-line lg:mt-0">
      {weeks.map((week) => {
        const shown = week._id === shownId;
        const submission = submissionFor(week._id);
        return (
          <li key={week._id} className="border-b border-line">
            <button
              type="button"
              onClick={() => onShow(week._id)}
              aria-current={shown || undefined}
              className={`grid w-full gap-x-6 gap-y-1 py-4 text-left transition-colors hover:text-strong sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:items-baseline ${row(shown)}`}
            >
              <span>Week {week.week_number}</span>
              <span className="min-w-0 text-lg text-strong">
                {week.title || "No title yet"}
              </span>
              {submission ? (
                <StatusTag status={submission.status} />
              ) : (
                <span className="text-sm text-muted">{when(week)}</span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  </section>
);

export default WeekList;
