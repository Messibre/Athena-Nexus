import React from "react";
import { Link } from "react-router-dom";
import { StatusTag } from "../ui";
import { formatDate, isPast } from "../../utils/dates";
import ProjectLinks from "./ProjectLinks";
import ReviewNote from "./ReviewNote";
import { editPath, weekIdOf, weekName } from "./projects";

const EarlierProject = ({ project }) => {
  const week = project.week_id;
  const name = weekName(week);
  const sentOn = formatDate(project.created_at);
  const canEdit = week?._id && !isPast(week.deadlineDate);

  return (
    <li className="grid gap-x-8 gap-y-2 border-b border-line py-5 sm:grid-cols-[minmax(0,1fr)_12rem]">
      <div className="min-w-0">
        <h3 className="text-lg font-light">{name}</h3>
        {sentOn && <p className="text-sm text-muted">Sent on {sentOn}</p>}
      </div>
      <div className="flex flex-wrap items-start gap-x-6 gap-y-2 sm:flex-col">
        <StatusTag status={project.status} className="min-h-[1.75rem]" />
        <ProjectLinks project={project} about={name}>
          {canEdit && (
            <Link to={editPath(weekIdOf(project), project._id)} className="link">
              Edit<span className="sr-only"> {name}</span>
            </Link>
          )}
        </ProjectLinks>
      </div>
      {project.reviewerNotes && (
        <ReviewNote note={project.reviewerNotes} className="mt-1" />
      )}
    </li>
  );
};

const EarlierProjects = ({ projects }) => (
  <section aria-labelledby="earlier-projects" className="mt-16">
    <h2 id="earlier-projects" className="text-2xl font-extralight">
      Earlier projects
    </h2>
    <ul className="mt-4 border-t border-line">
      {projects.map((project) => (
        <EarlierProject key={project._id} project={project} />
      ))}
    </ul>
  </section>
);

export default EarlierProjects;
