import React from "react";
import { Link } from "react-router-dom";
import { StatusTag } from "../ui";
import { formatDate, isPast, timeLeft } from "../../utils/dates";

const when = ({ deadlineDate }) =>
  isPast(deadlineDate)
    ? `Closed ${formatDate(deadlineDate)}`
    : timeLeft(deadlineDate);

const WeekList = ({ weeks, shownId, submissionFor }) => (
  <section aria-labelledby="all-weeks" className="mt-12">
    <h2 id="all-weeks" className="text-xl font-light">
      All weeks
    </h2>
    <ul className="mt-3 border-t border-line">
      {weeks.map((week) => {
        const shown = week._id === shownId;
        const submission = submissionFor(week._id);
        return (
          <li key={week._id} className="border-b border-line">
            <Link
              to={`?week=${week._id}`}
              aria-current={shown || undefined}
              className={`-mx-3 grid gap-x-6 px-3 py-3 transition-colors hover:bg-raised sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:items-baseline ${shown ? "bg-raised" : ""}`}
            >
              <span className={shown ? "text-accent" : ""}>
                Week {week.week_number}
              </span>
              <span className="min-w-0 text-strong">
                {week.title || "No title yet"}
              </span>
              {submission ? (
                <StatusTag status={submission.status} />
              ) : (
                <span className="text-sm text-muted">{when(week)}</span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
);

export default WeekList;
