import React from "react";
import { useDispatch, useSelector } from "react-redux";
import EarlierProjects from "../components/account/EarlierProjects";
import MilestoneProgress from "../components/account/MilestoneProgress";
import Ranking from "../components/account/Ranking";
import ThisWeek from "../components/account/ThisWeek";
import { weekIdOf } from "../components/account/projects";
import { useLoad } from "../components/account/useLoad";
import { Button, Loading, Notice, PageHeader } from "../components/ui";
import { selectUser } from "../redux/selectors/authSelectors";
import { fetchMySubmissions } from "../redux/thunks/submissionsThunks";
import { fetchActiveWeek } from "../redux/thunks/weeksThunks";

// The API answers "no active week" with this message and status 404.
const NO_ACTIVE_WEEK = "No active week found";

const Retry = ({ onClick, children }) => (
  <Notice
    tone="bad"
    action={
      <Button variant="secondary" onClick={onClick}>
        Try again
      </Button>
    }
  >
    {children}
  </Notice>
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const submissions = useLoad(() => dispatch(fetchMySubmissions()).unwrap());
  const activeWeek = useLoad(() => dispatch(fetchActiveWeek()).unwrap());

  if (submissions.status === "loading" || activeWeek.status === "loading") {
    return <Loading label="Loading your dashboard" shape="page" />;
  }

  const week = activeWeek.data;
  const weekFailed =
    activeWeek.status === "failed" && activeWeek.error !== NO_ACTIVE_WEEK;
  const projectsFailed = submissions.status === "failed";
  const projects = Array.isArray(submissions.data) ? submissions.data : [];
  const current = week
    ? projects.find((project) => weekIdOf(project) === week._id)
    : undefined;
  const earlier = projects.filter((project) => project !== current);

  return (
    <div className="shell pb-20">
      {week ? (
        <ThisWeek
          week={week}
          project={current}
          projectsFailed={projectsFailed}
        />
      ) : (
        <PageHeader
          title={weekFailed ? "Dashboard" : "No challenge is open right now"}
        />
      )}

      {weekFailed && (
        <Retry onClick={activeWeek.retry}>
          We could not load this week's challenge.
        </Retry>
      )}
      {projectsFailed && (
        <div className="mt-6">
          <Retry onClick={submissions.retry}>
            We could not load your projects.
          </Retry>
        </div>
      )}

      <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-12">
          <MilestoneProgress />
          {earlier.length > 0 && <EarlierProjects projects={earlier} />}
        </div>
        <Ranking username={user?.username} />
      </div>
    </div>
  );
};

export default Dashboard;
