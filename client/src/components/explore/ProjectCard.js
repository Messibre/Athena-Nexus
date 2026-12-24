import React, { memo, useState } from "react";
import { ProjectImage } from "../ui";
import OutLink from "./OutLink";

const LONG_TEXT = 220;

const Text = ({ children }) => {
  const isLong = children.length > LONG_TEXT;
  const [open, setOpen] = useState(!isLong);
  return (
    <div>
      <p className={`whitespace-pre-line ${open ? "" : "line-clamp-4"}`}>
        {children}
      </p>
      {isLong && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="link min-h-touch"
        >
          {open ? "Show less" : "Read all"}
        </button>
      )}
    </div>
  );
};

const ProjectCard = ({ project }) => {
  const [broken, setBroken] = useState(false);
  const { team, text, tags, repoUrl, liveUrl, picture } = project;

  return (
    <li className="flex min-w-0 flex-col gap-3 rounded border border-line p-5 transition-colors hover:border-accent">
      {picture && !broken && (
        <ProjectImage
          src={picture}
          alt={`The project by ${team}`}
          className="mb-2 aspect-[16/10] w-full"
          onError={() => setBroken(true)}
        />
      )}
      <div>
        <h2
          tabIndex={-1}
          className="scroll-mt-24 text-xl font-light focus:outline-none"
        >
          {team}
        </h2>
        <p className="mt-1 text-sm">
          <span className="font-normal text-accent">{project.groupNote}</span>
          {project.groupTitle && ` ${project.groupTitle}`}
        </p>
      </div>
      {text && <Text>{text}</Text>}
      {tags.length > 0 && (
        <p className="text-sm text-muted">{tags.join(", ")}</p>
      )}
      <p className="mt-auto flex flex-wrap gap-x-6">
        {repoUrl && (
          <OutLink
            href={repoUrl}
            about={`by ${team}`}
            className="inline-flex min-h-touch items-center"
          >
            Code
          </OutLink>
        )}
        {liveUrl && (
          <OutLink
            href={liveUrl}
            about={`by ${team}`}
            className="inline-flex min-h-touch items-center"
          >
            Live site
          </OutLink>
        )}
      </p>
    </li>
  );
};

export default memo(ProjectCard);
