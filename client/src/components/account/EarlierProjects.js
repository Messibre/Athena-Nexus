import React from "react";
import { Link } from "react-router-dom";
import { StatusTag } from "../ui";
import { isPast } from "../../utils/dates";
import { weekName } from "../../utils/weeks";
import ProjectLinks from "../ProjectLinks";
import ReviewNote from "../ReviewNote";
import { editPath, weekIdOf } from "./projects";

const EarlierProject = ({ project }) => {
  const week = project.week_id;
  const name = weekName(week);
  const canEdit = week?._id && !isPast(week.deadlineDate);

  return (
    <li className="grid gap-x-8 border-b border-line py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <h3 className="font-normal">{name}</h3>
        <StatusTag status={project.status} />
      </div>
      <ProjectLinks
        repoUrl={project.github_repo_url}
        liveUrl={project.github_live_demo_url}
        about={`for ${name}`}
      >
        {canEdit && (
          <Link
            to={editPath(weekIdOf(project), project._id)}
            className="link inline-flex min-h-touch items-center"
          >
            Edit<span className="sr-only"> {name}</span>
          </Link>
        )}
      </ProjectLinks>
      {project.reviewerNotes && (
        <ReviewNote
          note={project.reviewerNotes}
          className="py-2 sm:col-span-2"
        />
      )}
    </li>
  );
};

const EarlierProjects = ({ projects }) => (
  <section aria-labelledby="earlier-projects">
    <h2 id="earlier-projects" className="text-xl font-light">
      Earlier projects
    </h2>
    <ul className="mt-3 border-t border-line">
      {projects.map((project) => (
        <EarlierProject key={project._id} project={project} />
      ))}
    </ul>
  </section>
);

export default EarlierProjects;
