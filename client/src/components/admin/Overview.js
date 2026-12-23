import React from "react";
import { useSelector } from "react-redux";
import {
  selectAdminFeedback,
  selectAdminMilestoneSubmissions,
  selectAdminStats,
  selectAdminSubmissions,
} from "../../redux/selectors/adminSelectors";
import { formatDate } from "../../utils/dates";
import { Button } from "../ui";
import { SectionHeader } from "./parts";
import { timeOf } from "./records";

const oldest = (items, date) =>
  items.map(date).filter(Boolean).sort((a, b) => timeOf(a) - timeOf(b))[0];

const Overview = () => {
  const stats = useSelector(selectAdminStats) || {};
  const submissions = useSelector(selectAdminSubmissions);
  const milestoneSubmissions = useSelector(selectAdminMilestoneSubmissions);
  const feedback = useSelector(selectAdminFeedback);

  const pending = (list) => list.filter((item) => item.status === "pending");
  const queues = [
    {
      tab: "submissions",
      name: ["weekly submission", "to review"],
      action: "Review weekly submissions",
      items: pending(submissions),
      date: (item) => item.created_at,
    },
    {
      tab: "milestone-subs",
      name: ["milestone submission", "to review"],
      action: "Review milestone submissions",
      items: pending(milestoneSubmissions),
      date: (item) => item.createdAt,
    },
    {
      tab: "feedback",
      name: ["new feedback message"],
      action: "Read the feedback",
      items: feedback.filter((item) => item.status === "new"),
      date: (item) => item.createdAt,
    },
  ];
  const first = queues.find(({ items }) => items.length);

  const totals = [
    ["Teams", stats.totalUsers],
    ["Weeks", stats.totalWeeks],
    ["Weekly submissions", stats.totalSubmissions],
    ["Approved weekly submissions", stats.approvedSubmissions],
    ["Milestone submissions", milestoneSubmissions.length],
    ["Feedback messages", stats.totalFeedback],
  ];

  return (
    <>
      <SectionHeader title="Overview">
        {first ? "This is waiting for you." : "Nothing is waiting for you."}
      </SectionHeader>

      <ul aria-label="Waiting" className="border-b border-line">
        {queues.map((queue) => {
          const since = oldest(queue.items, queue.date);
          const [noun, task = ""] = queue.name;
          return (
            <li
              key={queue.tab}
              className="flex flex-col gap-x-8 gap-y-4 border-t border-line py-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-4">
                <span className="min-w-[3.5rem] text-3xl font-extralight text-strong">
                  {queue.items.length}
                </span>
                <span className="min-w-0">
                  <span className="text-strong">
                    {`${noun}${queue.items.length === 1 ? "" : "s"} ${task}`}
                  </span>
                  {since && (
                    <span className="block text-sm text-muted">
                      The oldest is from {formatDate(since)}.
                    </span>
                  )}
                </span>
              </div>
              {queue.items.length > 0 && (
                <Button
                  to={`?tab=${queue.tab}`}
                  variant={queue === first ? "primary" : "secondary"}
                  className="shrink-0"
                >
                  {queue.action}
                </Button>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="mt-14 text-xl font-light">In total</h2>
      <dl className="mt-4 max-w-text border-b border-line">
        {totals.map(([name, count]) => (
          <div
            key={name}
            className="flex items-baseline justify-between gap-6 border-t border-line py-3"
          >
            <dt>{name}</dt>
            <dd className="text-lg font-normal text-strong">
              {count ?? "Not known"}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
};

export default Overview;
