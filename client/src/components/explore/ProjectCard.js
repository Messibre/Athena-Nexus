import React, { memo, useState } from "react";
import { ProjectImage } from "../ui";
import ProjectLinks from "../ProjectLinks";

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
  const { team, text, tags, repoUrl, liveUrl, picture } = project;

  return (
    <li className="flex min-w-0 flex-col gap-3 rounded border border-line p-5">
      <ProjectImage
        src={picture}
        alt={`The project by ${team}`}
        className="mb-1 aspect-[16/10] w-full"
      />
      <div>
        <h2
          tabIndex={-1}
          className="scroll-mt-24 text-xl font-light focus:outline-none"
        >
          {team}
        </h2>
        <p className="text-sm">{project.groupNote}</p>
      </div>
      {text && <Text>{text}</Text>}
      {tags.length > 0 && (
        <p className="text-sm text-muted">{tags.join(", ")}</p>
      )}
      <ProjectLinks
        repoUrl={repoUrl}
        liveUrl={liveUrl}
        about={`by ${team}`}
        className="mt-auto"
      />
    </li>
  );
};

export default memo(ProjectCard);
