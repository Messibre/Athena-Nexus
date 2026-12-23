import React from "react";
import { useDispatch } from "react-redux";
import { Button, Loading, PageHeader } from "../ui";
import {
  fetchMySubmissions,
  fetchSubmissionById,
} from "../../redux/thunks/submissionsThunks";
import { formatDateTime, isPast } from "../../utils/dates";
import DeadlineLine from "./DeadlineLine";
import ProjectForm from "./ProjectForm";
import { isOwnProject, userIdOf, weekIdOf, weekName } from "./projects";
import UnsentText from "./UnsentText";
import { useLoad } from "./useLoad";

// This address answers 403 instead of 401 when the login needs a refresh, so the
// refresh never happens. The team's own list does refresh, and has the same project.
const loadProject = (dispatch, id) =>
  dispatch(fetchSubmissionById(id))
    .unwrap()
    .catch(async (reason) => {
      if (reason !== "Submission not available") throw reason;
      const mine = await dispatch(fetchMySubmissions()).unwrap();
      const project = mine.find((item) => item._id === id);
      if (!project) throw reason;
      return project;
    });

const Message = ({ title, children, action, below }) => (
  <div className="shell pb-20">
    <PageHeader title={title}>{children}</PageHeader>
    <div className="flex flex-wrap gap-3">
      {action}
      <Button to="/dashboard" variant={action ? "secondary" : "primary"}>
        Open your dashboard
      </Button>
    </div>
    {below}
  </div>
);

const EditProject = ({ id, user, weeks, onSent }) => {
  const dispatch = useDispatch();
  const { status, data: project, error, retry } = useLoad(() =>
    loadProject(dispatch, id),
  );

  if (status === "loading") {
    return <Loading label="Opening your project" className="min-h-[70vh]" />;
  }
  if (error === "Submission not found") {
    return (
      <Message title="We could not find this project">
        It may have been removed, or the link is not complete.
      </Message>
    );
  }
  if (
    /^Not authorized|^Submission not available/.test(error) ||
    (project && !isOwnProject(project, user))
  ) {
    return (
      <Message title="You can't change this project">
        It belongs to another team.
      </Message>
    );
  }
  if (!project) {
    return (
      <Message
        title="We could not open your project"
        action={<Button onClick={retry}>Try again</Button>}
      >
        Your project is safe. Check your connection and try again.
      </Message>
    );
  }

  const week = weeks.find((item) => item._id === weekIdOf(project));
  if (!week) {
    return (
      <Message title="You can't change this project">
        The week it was made for does not exist any more.
      </Message>
    );
  }
  if (isPast(week.deadlineDate)) {
    return (
      <Message
        title={`${weekName(week)} is closed`}
        below={<UnsentText userId={userIdOf(user)} weekId={week._id} />}
      >
        The deadline was {formatDateTime(week.deadlineDate)}, so you can't
        change your project now.
      </Message>
    );
  }

  return (
    <div className="shell pb-20">
      <PageHeader
        title={
          project.status === "rejected" ? "Fix your project" : "Edit your project"
        }
      >
        <DeadlineLine week={week} />
      </PageHeader>
      <ProjectForm
        userId={userIdOf(user)}
        week={week}
        project={project}
        onSent={(saved) =>
          onSent({ week, status: saved?.status, edited: true })
        }
      />
    </div>
  );
};

export default EditProject;
