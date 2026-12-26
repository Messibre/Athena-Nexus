import React from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Button, Field, Notice, PageHeader } from "../ui";
import { selectMySubmissions } from "../../redux/selectors/submissionsSelectors";
import { formatDateTime, isPast } from "../../utils/dates";
import DeadlineLine from "./DeadlineLine";
import ProjectForm from "./ProjectForm";
import UnsentText from "./UnsentText";
import { editPath, isOwnProject, userIdOf, weekIdOf } from "./projects";
import { weekName } from "../../utils/weeks";

const NewProject = ({ user, weeks, onSent }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const knownProjects = useSelector(selectMySubmissions);

  const asked = searchParams.get("week");
  const week = weeks.find((item) =>
    asked ? item._id === asked : item.isActive,
  );
  const open = weeks.filter((item) => !isPast(item.deadlineDate));
  const isOpen = open.includes(week);
  const sent =
    week &&
    knownProjects.find(
      (project) =>
        isOwnProject(project, user) && weekIdOf(project) === week._id,
    );

  // The choice lives in the address, so it is still there after a new login.
  const chooseWeek = (event) =>
    setSearchParams({ week: event.target.value }, { replace: true });

  return (
    <div className="shell pb-20">
      <PageHeader
        title={
          isOpen && !(open.length > 1)
            ? `Submit project for ${weekName(week)}`
            : "Submit project"
        }
      >
        {isOpen && <DeadlineLine week={week} />}
      </PageHeader>

      {!isOpen && (
        <Notice
          className="max-w-text"
          title={
            week
              ? `${weekName(week)} is closed`
              : asked
                ? "We could not find this week"
                : "No challenge is open right now"
          }
          action={
            <Button to="/dashboard" variant="secondary">
              Open dashboard
            </Button>
          }
        >
          {week
            ? `The deadline was ${formatDateTime(week.deadlineDate)}, so you can't submit a project now.`
            : null}
        </Notice>
      )}

      {(open.length > 1 || (open.length === 1 && !isOpen)) && (
        <Field
          label="Week"
          as="select"
          className={`max-w-text ${isOpen ? "mb-5" : "mt-6"}`}
          value={isOpen ? week._id : ""}
          onChange={chooseWeek}
        >
          {!isOpen && (
            <option value="" disabled>
              Choose a week
            </option>
          )}
          {open.map((item) => (
            <option key={item._id} value={item._id}>
              {weekName(item)}
            </option>
          ))}
        </Field>
      )}

      {week && !isOpen && (
        <UnsentText userId={userIdOf(user)} weekId={week._id} />
      )}

      {isOpen && sent && (
        <Notice
          className="max-w-text"
          title="Your team already submitted a project for this week"
          action={
            <Button to={editPath(week._id, sent._id)}>Edit project</Button>
          }
        />
      )}
      {isOpen && !sent && (
        <ProjectForm
          key={week._id}
          userId={userIdOf(user)}
          week={week}
          onSent={(project) => onSent({ status: project?.status })}
        />
      )}
    </div>
  );
};

export default NewProject;
