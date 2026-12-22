import React from "react";
import { Link } from "react-router-dom";
import { Button, StatusTag } from "../ui";
import { contacts } from "../../content/site";
import { formatDateTime, isPast, timeLeft } from "../../utils/dates";
import ProjectLinks from "./ProjectLinks";
import ReviewNote from "./ReviewNote";
import { editPath, submitPath, weekName } from "./projects";

// What the team can do now. The server accepts new and changed projects until
// the deadline, also when a project is already approved.
const nextStep = (week, project) => {
  const closed = isPast(week.deadlineDate);

  if (!project) {
    return closed
      ? {
          text: "The deadline has passed and your team did not submit. A new challenge comes every week. Until then you can work on a milestone.",
          action: { label: "Open the milestones", to: "/milestones" },
        }
      : {
          text: "Your team has not submitted yet. Build it together, then send us the link to your code.",
          action: {
            label: "Submit your project",
            to: submitPath(week._id),
            main: true,
          },
        };
  }

  const edit = editPath(week._id, project._id);

  if (project.status === "approved") {
    return {
      text: "Your project is in the gallery. Everyone can see it now.",
      action: { label: "See it in the gallery", to: `/gallery/${week._id}` },
      edit: closed ? null : edit,
    };
  }
  if (project.status === "rejected") {
    return closed
      ? {
          text: "The deadline has passed, so you can't send it again for this week.",
          askUs: true,
        }
      : {
          text: "Fix your project and send it again before the deadline. We will look at it once more.",
          action: { label: "Fix and send again", to: edit, main: true },
        };
  }
  return closed
    ? {
        text: "We have your project and will review it. You don't need to do anything now.",
      }
    : {
        text: "We have your project and will review it. You can still change it until the deadline.",
        action: { label: "Edit your project", to: edit },
      };
};

const ThisWeek = ({ week, project, projectsFailed }) => {
  const { text, action, edit, askUs } = nextStep(week, project);
  const closed = isPast(week.deadlineDate);

  return (
    <div className="grid gap-x-16 gap-y-10 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <header className="min-w-0">
        <h1 className="text-3xl font-extralight">{weekName(week)}</h1>
        <p className="mt-3 text-lg">
          {closed ? "Closed" : timeLeft(week.deadlineDate)}
          {week.deadlineDate && (
            <span className="text-muted">
              {closed ? " since " : ", until "}
              {formatDateTime(week.deadlineDate)}
            </span>
          )}
        </p>
      </header>

      {!projectsFailed && (
        <section
          aria-labelledby="your-project"
          className="min-w-0 border-y border-line py-6 lg:row-span-2 lg:border-y-0 lg:border-l lg:py-0 lg:pl-8"
        >
          <h2 id="your-project" className="text-xl font-light">
            Your project
          </h2>
          {project && <StatusTag status={project.status} className="mt-2" />}
          {(project?.reviewerNotes || project?.status === "rejected") && (
            <ReviewNote note={project.reviewerNotes} className="mt-4" />
          )}
          <p className="mt-4 max-w-text">
            {text}
            {askUs && (
              <>
                {" "}
                <a href={contacts.emailHref} className="link">
                  Write to us
                </a>{" "}
                if you have a question about the review.
              </>
            )}
          </p>
          {action && (
            <Button
              to={action.to}
              variant={action.main ? "primary" : "secondary"}
              className="mt-5"
            >
              {action.label}
            </Button>
          )}
          {project && (
            <ProjectLinks project={project} className="mt-4">
              {edit && (
                <Link to={edit} className="link">
                  Edit
                </Link>
              )}
            </ProjectLinks>
          )}
        </section>
      )}

      <div className="min-w-0 max-w-text lg:col-start-1">
        {week.description && (
          <p className="mb-4 line-clamp-6 whitespace-pre-line">
            {week.description}
          </p>
        )}
        <Link to="/challenges" className="link inline-block py-1">
          Read the full challenge
        </Link>
      </div>
    </div>
  );
};

export default ThisWeek;
