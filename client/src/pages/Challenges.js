import React, { useEffect, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import OutLink from "../components/explore/OutLink";
import WeekAction from "../components/explore/WeekAction";
import WeekList from "../components/explore/WeekList";
import useAccount from "../components/explore/useAccount";
import useRequest from "../components/explore/useRequest";
import {
  Button,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
} from "../components/ui";
import { selectMySubmissions } from "../redux/selectors/submissionsSelectors";
import { selectWeeks } from "../redux/selectors/weeksSelectors";
import { fetchMySubmissions } from "../redux/thunks/submissionsThunks";
import { fetchWeeks } from "../redux/thunks/weeksThunks";
import { isPast } from "../utils/dates";

// Between two weeks no week is active. Then the newest open one comes first.
const firstWeek = (weeks) =>
  weeks.find((week) => week.isActive) ||
  weeks.find((week) => !isPast(week.deadlineDate)) ||
  weeks[0];

// Without a title, the heading already says the week number.
const weekLine = ({ week_number, title, isActive, deadlineDate }) => {
  const isNow = isActive && !isPast(deadlineDate);
  if (!title) return isNow ? "This week's challenge" : "";
  return `Week ${week_number}${isNow ? ", this week's challenge" : ""}`;
};

const Challenges = () => {
  const account = useAccount();
  const allWeeks = useSelector(selectWeeks);
  const mySubmissions = useSelector(selectMySubmissions);
  const [params] = useSearchParams();
  const chosenId = params.get("week");
  const previousId = useRef(chosenId);
  const weekRef = useRef(null);

  const loadWeeks = useRequest("weeks", fetchWeeks);
  const mine = useRequest(
    account.signedIn && `mine:${account.id}`,
    fetchMySubmissions,
  );

  const weeks = useMemo(
    () => [...allWeeks].sort((a, b) => b.week_number - a.week_number),
    [allWeeks],
  );
  const week = weeks.find(({ _id }) => _id === chosenId) || firstWeek(weeks);

  const submissionFor = (weekId) =>
    mine.status === "ready"
      ? mySubmissions.find(
          ({ week_id }) => (week_id?._id || week_id) === weekId,
        )
      : undefined;

  useEffect(() => {
    if (previousId.current === chosenId) return;
    previousId.current = chosenId;
    window.scrollTo(0, 0);
    weekRef.current?.focus({ preventScroll: true });
  }, [chosenId]);

  if (!week) {
    return (
      <div className="shell pb-20">
        <PageHeader title="Weekly challenge" />
        {loadWeeks.status === "loading" && (
          <Loading label="Loading the challenge" />
        )}
        {loadWeeks.status === "failed" && (
          <Notice
            tone="bad"
            title="We could not load the challenges"
            action={<Button onClick={loadWeeks.retry}>Try again</Button>}
          >
            Check your connection, then try again.
          </Notice>
        )}
        {loadWeeks.status === "ready" && (
          <EmptyState
            title="No challenge yet"
            action={<Button to="/milestones">Open the milestones</Button>}
          >
            Until the next one, you can work on a milestone.
          </EmptyState>
        )}
      </div>
    );
  }

  return (
    <div className="shell pb-20">
      <section
        ref={weekRef}
        tabIndex={-1}
        aria-label={week.title || `Week ${week.week_number}`}
        className="focus:outline-none"
      >
        <PageHeader title={week.title || `Week ${week.week_number}`}>
          {weekLine(week)}
        </PageHeader>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <div className="lg:order-last">
            <WeekAction
              week={week}
              account={account}
              mine={mine}
              submission={submissionFor(week._id)}
            />
          </div>

          <div className="space-y-8">
            <p className="max-w-text whitespace-pre-line">
              {week.description || "No description yet."}
            </p>
            {week.resources?.length > 0 && (
              <div>
                <h2 className="text-lg font-normal">Helpful links</h2>
                <ul className="mt-2 space-y-2">
                  {week.resources.map((resource) => (
                    <li key={resource}>
                      <OutLink href={resource} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <WeekList
        weeks={weeks}
        shownId={week._id}
        submissionFor={submissionFor}
      />
    </div>
  );
};

export default Challenges;
