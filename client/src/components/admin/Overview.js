import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ChevronRight } from "lucide-react";
import {
  selectAdminFeedback,
  selectAdminMilestoneSubmissions,
  selectAdminSubmissions,
} from "../../redux/selectors/adminSelectors";
import { formatDate } from "../../utils/dates";
import { SectionHeader } from "./parts";
import { timeOf } from "./records";

const oldest = (items) =>
  items
    .map((item) => item.created_at || item.createdAt || item.timestamp)
    .filter(Boolean)
    .sort((a, b) => timeOf(a) - timeOf(b))[0];

const withStatus = (items, status) =>
  items.filter((item) => item.status === status);

const Overview = () => {
  const queues = [
    {
      tab: "submissions",
      name: "Weekly submissions to review",
      items: withStatus(useSelector(selectAdminSubmissions), "pending"),
    },
    {
      tab: "milestone-subs",
      name: "Milestone submissions to review",
      items: withStatus(
        useSelector(selectAdminMilestoneSubmissions),
        "pending",
      ),
    },
    {
      tab: "feedback",
      name: "New feedback",
      items: withStatus(useSelector(selectAdminFeedback), "new"),
    },
  ].filter(({ items }) => items.length);

  return (
    <>
      <SectionHeader title="Overview">
        {!queues.length && "Nothing is waiting for you."}
      </SectionHeader>

      {queues.length > 0 && (
        <ul aria-label="Waiting" className="border-t border-line">
          {queues.map(({ tab, name, items }) => {
            const since = formatDate(oldest(items));
            return (
              <li key={tab} className="border-b border-line">
                <Link
                  to={`?tab=${tab}`}
                  className="-mx-3 flex items-center gap-4 px-3 py-4 transition-colors hover:bg-raised"
                >
                  <span className="min-w-[3rem] text-3xl font-light tabular-nums text-strong">
                    {items.length}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-strong">{name}</span>
                    {since && (
                      <span className="block text-sm text-muted">
                        Oldest from {since}
                      </span>
                    )}
                  </span>
                  <ChevronRight
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="shrink-0 text-muted"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
};

export default Overview;
