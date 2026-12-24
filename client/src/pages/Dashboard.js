import React from "react";
import { useDispatch, useSelector } from "react-redux";
import WelcomeGuide from "../components/WelcomeGuide";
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
    return <Loading label="Loading your dashboard" className="min-h-[70vh]" />;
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
        <ThisWeek week={week} project={current} projectsFailed={projectsFailed} />
      ) : (
        <PageHeader
          title={weekFailed ? "Your dashboard" : "No challenge is open right now"}
          className="pb-6"
        >
          {!weekFailed && "A new one comes every week. You will see it here."}
        </PageHeader>
      )}

      {weekFailed && (
        <Retry onClick={activeWeek.retry}>
          We could not load this week's challenge.
        </Retry>
      )}
      {projectsFailed && (
        <div className="mt-10">
          <Retry onClick={submissions.retry}>
            We could not load your projects. They are safe.
          </Retry>
        </div>
      )}

      {!projectsFailed && projects.length === 0 && (
        <div className="mt-12">
          <WelcomeGuide />
        </div>
      )}
      <MilestoneProgress userId={user?._id || user?.id} />
      {earlier.length > 0 && <EarlierProjects projects={earlier} />}
      <Ranking username={user?.username} />
    </div>
  );
};

export default Dashboard;
