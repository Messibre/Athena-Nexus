import React, { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import AdminNav from "../components/admin/AdminNav";
import Feedback from "../components/admin/Feedback";
import MilestoneQueue from "../components/admin/MilestoneQueue";
import Milestones from "../components/admin/Milestones";
import Overview from "../components/admin/Overview";
import Teams from "../components/admin/Teams";
import useAdminData from "../components/admin/useAdminData";
import WeeklyQueue from "../components/admin/WeeklyQueue";
import Weeks from "../components/admin/Weeks";
import { Button, Loading, Notice } from "../components/ui";
import {
  selectAdminFeedback,
  selectAdminMilestoneSubmissions,
  selectAdminSubmissions,
} from "../redux/selectors/adminSelectors";

// "tab" is the name in the address. People have these links saved, so it stays.
// "needs" are the lists a section cannot do without.
const sections = [
  {
    tab: "stats",
    label: "Overview",
    Section: Overview,
    needs: ["stats", "submissions", "milestoneSubmissions", "feedback"],
  },
  {
    tab: "submissions",
    label: "Weekly submissions",
    Section: WeeklyQueue,
    needs: ["submissions"],
  },
  {
    tab: "milestone-subs",
    label: "Milestone submissions",
    Section: MilestoneQueue,
    needs: ["milestoneSubmissions"],
  },
  {
    tab: "feedback",
    label: "Feedback",
    Section: Feedback,
    needs: ["feedback"],
  },
  {
    tab: "weeks",
    label: "Weeks",
    Section: Weeks,
    needs: ["weeks", "submissions"],
  },
  {
    tab: "milestones",
    label: "Milestones",
    Section: Milestones,
    needs: ["categories", "levels", "challenges", "milestoneSubmissions"],
  },
  {
    tab: "users",
    label: "Teams",
    Section: Teams,
    needs: ["users", "submissions", "milestoneSubmissions"],
  },
];

const countWith = (items, status) =>
  items.filter((item) => item.status === status).length;

const AdminPanel = () => {
  const [searchParams] = useSearchParams();
  const wanted = searchParams.get("tab");
  const { tab, label, Section, needs } =
    sections.find((section) => section.tab === wanted) || sections[0];
  const { states, load } = useAdminData(needs);
  const contentRef = useRef(null);
  const previousTab = useRef(tab);

  const waiting = {
    submissions: countWith(useSelector(selectAdminSubmissions), "pending"),
    "milestone-subs": countWith(
      useSelector(selectAdminMilestoneSubmissions),
      "pending",
    ),
    feedback: countWith(useSelector(selectAdminFeedback), "new"),
  };

  useEffect(() => {
    if (previousTab.current === tab) return;
    previousTab.current = tab;
    contentRef.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [tab]);

  const failed = needs.filter((name) => states[name]?.error);
  const ready = needs.every((name) => states[name] === "ready");

  const content = () => {
    if (failed.length) {
      return (
        <>
          <h1 className="sr-only">{label}</h1>
          <Notice
            tone="bad"
            title={`${label} did not load`}
            className="mt-6 lg:mt-10"
            action={
              <Button
                variant="secondary"
                onClick={() => failed.forEach(load)}
              >
                Try again
              </Button>
            }
          >
            {states[failed[0]].error}
          </Notice>
        </>
      );
    }
    if (!ready) {
      return (
        <>
          <h1 className="sr-only">{label}</h1>
          <Loading />
        </>
      );
    }
    return <Section reload={load} />;
  };

  return (
    <div className="shell-wide flex flex-col pb-20 lg:flex-row lg:gap-12">
      <AdminNav sections={sections} current={tab} waiting={waiting} />
      <div
        ref={contentRef}
        tabIndex={-1}
        className="min-w-0 flex-1 focus:outline-none"
      >
        {content()}
      </div>
    </div>
  );
};

export default AdminPanel;
