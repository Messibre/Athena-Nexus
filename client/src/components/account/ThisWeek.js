import React from "react";
import { Link } from "react-router-dom";
import { Button, StatusTag } from "../ui";
import { formatDateTime, isPast, timeLeft } from "../../utils/dates";
import { weekName } from "../../utils/weeks";
import ProjectLinks from "../ProjectLinks";
import ReviewNote from "../ReviewNote";
import { editPath, submitPath } from "./projects";

// What the team can do now. The server accepts new and changed projects until
// the deadline, also when a project is already approved.
const nextStep = (week, project) => {
  const closed = isPast(week.deadlineDate);

  if (!project) {
    return closed
      ? { text: "Your team did not submit a project for this week." }
      : {
          action: {
            label: "Submit project",
            to: submitPath(week._id),
            main: true,
          },
        };
  }

  const edit = editPath(week._id, project._id);

  if (project.status === "approved") {
    return {
      action: { label: "View in gallery", to: `/gallery/${week._id}` },
      edit: closed ? null : edit,
    };
  }
  if (closed) return {};
  return project.status === "rejected"
    ? {
        text: "Fix it and submit it again before the deadline.",
        action: { label: "Fix project", to: edit, main: true },
      }
    : { action: { label: "Edit project", to: edit } };
};

const ThisWeek = ({ week, project, projectsFailed }) => {
  const { text, action, edit } = nextStep(week, project);
  const closed = isPast(week.deadlineDate);

  return (
    <div className="grid gap-x-16 gap-y-5 pt-8 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
      <div className="min-w-0 max-w-text">
        <h1 className="text-3xl font-light">{weekName(week)}</h1>
        <p className="mt-2">
          {closed ? "Closed" : timeLeft(week.deadlineDate)}
          {week.deadlineDate && (
            <span className="text-muted">
              {closed ? " since " : ", until "}
              {formatDateTime(week.deadlineDate)}
            </span>
          )}
        </p>
      </div>

      <div className="order-last min-w-0 max-w-text lg:order-none lg:col-start-1">
        {week.description && <p className="line-clamp-4">{week.description}</p>}
        <Link
          to={`/challenges?week=${week._id}`}
          className="link mt-2 inline-flex min-h-touch items-center"
        >
          Read the challenge
        </Link>
      </div>

      {!projectsFailed && (
        <section
          aria-labelledby="your-project"
          className="panel min-w-0 space-y-3 self-start lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <h2 id="your-project" className="text-xl font-light">
            Your project
          </h2>
          {project && <StatusTag status={project.status} />}
          {(project?.reviewerNotes || project?.status === "rejected") && (
            <ReviewNote note={project.reviewerNotes} />
          )}
          {text && <p>{text}</p>}
          {action && (
            <Button
              to={action.to}
              variant={action.main ? "primary" : "secondary"}
              className="w-full"
            >
              {action.label}
            </Button>
          )}
          {project && (
            <ProjectLinks
              repoUrl={project.github_repo_url}
              liveUrl={project.github_live_demo_url}
            >
              {edit && (
                <Link
                  to={edit}
                  className="link inline-flex min-h-touch items-center"
                >
                  Edit
                </Link>
              )}
            </ProjectLinks>
          )}
        </section>
      )}
    </div>
  );
};

export default ThisWeek;
